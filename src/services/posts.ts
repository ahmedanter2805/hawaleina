import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FEED_PAGE_SIZE, isFirebaseConfigured } from '../config';
import { Post, PostStatus, PostType } from '../types';
import {
  compareImageSignatures,
  computeImageSignatureFromFile,
  computeImageSignatureFromUrl,
} from '../utils/imageSimilarity';
import {
  addDemoPost,
  deleteDemoPost,
  getDemoPosts,
  resolveDemoPost,
  subscribeDemoStore,
} from './demoStore';
import { getFirebaseDb } from './firebase';
import { compressAndUploadImage, compressImageToDataUrl } from './storage';

export type PostFilter = 'all' | PostType;

export interface SimilarPostMatch {
  post: Post;
  similarity: number;
}

function docToPost(id: string, data: Record<string, unknown>): Post {
  const rawSig = Array.isArray(data.imageSignature)
    ? data.imageSignature.map((n) => Number(n))
    : undefined;
  return {
    id,
    type: data.type === 'found' ? 'found' : 'lost',
    imageUrl: String(data.imageUrl ?? ''),
    imageSignature: rawSig,
    description: String(data.description ?? ''),
    authorUid: String(data.authorUid ?? ''),
    authorUsername: String(data.authorUsername ?? 'student'),
    createdAt: Number(data.createdAt ?? Date.now()),
    status: data.status === 'resolved' ? 'resolved' : 'open',
  };
}

export function subscribeToPosts(params: {
  filter: PostFilter;
  pageLimit?: number;
  onUpdate: (posts: Post[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { filter, pageLimit = FEED_PAGE_SIZE, onUpdate, onError } = params;
  if (!isFirebaseConfigured()) {
    const emit = () => onUpdate(getDemoPosts(filter).slice(0, pageLimit));
    emit();
    return subscribeDemoStore(emit);
  }
  const db = getFirebaseDb();
  const postsRef = collection(db, 'posts');

  const q =
    filter === 'all'
      ? query(postsRef, orderBy('createdAt', 'desc'), limit(pageLimit))
      : query(
          postsRef,
          where('type', '==', filter),
          orderBy('createdAt', 'desc'),
          limit(pageLimit)
        );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        docToPost(d.id, d.data() as Record<string, unknown>)
      );
      onUpdate(items);
    },
    (err) => {
      onError(
        err.message?.includes('index')
          ? 'Firestore index is building or missing. Deploy firestore.indexes.json.'
          : 'Unable to load posts right now. Check your connection.'
      );
    }
  );
}

export async function createPost(params: {
  type: PostType;
  imageFile: File;
  description: string;
  authorUid: string;
  authorUsername: string;
  onProgress?: (percent: number) => void;
}): Promise<string> {
  const trimmed = params.description.trim();
  if (!params.imageFile) {
    throw new Error('Please attach a photo first.');
  }
  if (trimmed.length < 10) {
    throw new Error('Description must be at least 10 characters.');
  }

  let imageSignature: number[] | undefined;
  try {
    imageSignature = await computeImageSignatureFromFile(params.imageFile);
  } catch {
    imageSignature = undefined;
  }

  if (!isFirebaseConfigured()) {
    const dataUrl = await compressImageToDataUrl(
      params.imageFile,
      params.onProgress
    );
    return addDemoPost({
      type: params.type,
      imageUrl: dataUrl,
      ...(imageSignature ? { imageSignature } : {}),
      description: trimmed,
      authorUid: params.authorUid,
      authorUsername: params.authorUsername,
    });
  }

  const imageUrl = await compressAndUploadImage({
    file: params.imageFile,
    folder: 'posts',
    uid: params.authorUid,
    onProgress: params.onProgress,
  });

  const db = getFirebaseDb();
  const newPost = {
    type: params.type,
    imageUrl,
    ...(imageSignature ? { imageSignature } : {}),
    description: trimmed,
    authorUid: params.authorUid,
    authorUsername: params.authorUsername,
    createdAt: Date.now(),
    status: 'open' as PostStatus,
  };

  const ref = await addDoc(collection(db, 'posts'), newPost);
  return ref.id;
}

export async function markPostResolved(
  postId: string,
  currentUid: string
): Promise<void> {
  if (!isFirebaseConfigured()) {
    resolveDemoPost(postId, currentUid);
    return;
  }
  const db = getFirebaseDb();
  const postRef = doc(db, 'posts', postId);
  const snap = await getDoc(postRef);

  if (!snap.exists()) {
    throw new Error('This post no longer exists.');
  }
  if (snap.data().authorUid !== currentUid) {
    throw new Error('You can only update your own posts.');
  }

  await updateDoc(postRef, { status: 'resolved' });
}

export async function deletePost(
  postId: string,
  currentUid: string
): Promise<void> {
  if (!isFirebaseConfigured()) {
    deleteDemoPost(postId, currentUid);
    return;
  }
  const db = getFirebaseDb();
  const postRef = doc(db, 'posts', postId);
  const snap = await getDoc(postRef);

  if (!snap.exists()) {
    throw new Error('This post has already been deleted.');
  }
  if (snap.data().authorUid !== currentUid) {
    throw new Error('You can only delete your own posts.');
  }

  await deleteDoc(postRef);
}

async function fetchCandidatePosts(filter: PostFilter): Promise<Post[]> {
  if (!isFirebaseConfigured()) {
    return getDemoPosts(filter);
  }
  const db = getFirebaseDb();
  const postsRef = collection(db, 'posts');
  const q =
    filter === 'all'
      ? query(postsRef, orderBy('createdAt', 'desc'), limit(100))
      : query(
          postsRef,
          where('type', '==', filter),
          orderBy('createdAt', 'desc'),
          limit(100)
        );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) =>
    docToPost(d.id, d.data() as Record<string, unknown>)
  );
}

export async function searchPosts(params: {
  queryText: string;
  filter: PostFilter;
}): Promise<Post[]> {
  const allPosts = await fetchCandidatePosts(params.filter);

  const keywords = params.queryText
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (keywords.length === 0) return allPosts;

  return allPosts.filter((post) => {
    const text = `${post.description} ${post.authorUsername}`.toLowerCase();
    return keywords.every((word) => text.includes(word));
  });
}

export async function searchPostsByImage(params: {
  imageFile: File;
  filter: PostFilter;
  minSimilarity?: number;
}): Promise<SimilarPostMatch[]> {
  const minSimilarity = params.minSimilarity ?? 52;
  const querySig = await computeImageSignatureFromFile(params.imageFile);
  const candidates = await fetchCandidatePosts(params.filter);

  const scored = await Promise.all(
    candidates.map(async (post) => {
      const sig =
        post.imageSignature && post.imageSignature.length > 0
          ? post.imageSignature
          : await computeImageSignatureFromUrl(post.imageUrl);
      if (!sig) return null;
      const similarity = compareImageSignatures(querySig, sig);
      return { post, similarity };
    })
  );

  return scored
    .filter(
      (item): item is SimilarPostMatch =>
        item !== null && item.similarity >= minSimilarity
    )
    .sort((a, b) => b.similarity - a.similarity);
}
