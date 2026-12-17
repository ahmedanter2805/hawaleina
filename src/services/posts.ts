import { FEED_PAGE_SIZE, isSupabaseConfigured } from '../config';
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
import { compressAndUploadImage, compressImageToDataUrl } from './storage';
import { getSupabaseClient } from './supabase';

export type PostFilter = 'all' | PostType;

export interface SimilarPostMatch {
  post: Post;
  similarity: number;
}

function rowToPost(row: Record<string, unknown>): Post {
  const rawSig = Array.isArray(row.image_signature)
    ? row.image_signature.map((n) => Number(n))
    : undefined;
  const createdAtRaw = row.created_at
    ? new Date(String(row.created_at)).getTime()
    : Date.now();
  return {
    id: String(row.id ?? ''),
    type: row.type === 'found' ? 'found' : 'lost',
    imageUrl: String(row.image_url ?? ''),
    imageSignature: rawSig,
    description: String(row.description ?? ''),
    authorUid: String(row.author_uid ?? ''),
    authorUsername: String(row.author_username ?? 'student'),
    createdAt: Number.isFinite(createdAtRaw) ? createdAtRaw : Date.now(),
    status: row.status === 'resolved' ? 'resolved' : 'open',
  };
}

export function subscribeToPosts(params: {
  filter: PostFilter;
  pageLimit?: number;
  onUpdate: (posts: Post[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { filter, pageLimit = FEED_PAGE_SIZE, onUpdate, onError } = params;
  if (!isSupabaseConfigured()) {
    const emit = () => onUpdate(getDemoPosts(filter).slice(0, pageLimit));
    emit();
    return subscribeDemoStore(emit);
  }

  const supabase = getSupabaseClient();
  let active = true;

  const fetchPosts = async () => {
    let query = supabase
      .from('posts')
      .select(
        'id, type, image_url, image_signature, description, author_uid, author_username, status, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(pageLimit);

    if (filter !== 'all') {
      query = query.eq('type', filter);
    }

    const { data, error } = await query;
    if (!active) return;

    if (error) {
      onError('Unable to load posts right now. Check your connection.');
      return;
    }

    const items = (data ?? []).map((row) =>
      rowToPost(row as Record<string, unknown>)
    );
    onUpdate(items);
  };

  void fetchPosts();

  const channel = supabase
    .channel(`posts-feed-${filter}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'posts' },
      () => {
        void fetchPosts();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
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

  if (!isSupabaseConfigured()) {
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

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('posts')
    .insert({
      type: params.type,
      image_url: imageUrl,
      image_signature: imageSignature ?? null,
      description: trimmed,
      author_uid: params.authorUid,
      author_username: params.authorUsername,
      status: 'open' as PostStatus,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new Error('Could not publish post. Please try again.');
  }

  return String(data.id);
}

export async function markPostResolved(
  postId: string,
  currentUid: string
): Promise<void> {
  if (!isSupabaseConfigured()) {
    resolveDemoPost(postId, currentUid);
    return;
  }

  const supabase = getSupabaseClient();
  const { data: existing, error: fetchError } = await supabase
    .from('posts')
    .select('id, author_uid')
    .eq('id', postId)
    .maybeSingle();

  if (fetchError) {
    throw new Error('Unable to update this post right now.');
  }
  if (!existing) {
    throw new Error('This post no longer exists.');
  }
  if (existing.author_uid !== currentUid) {
    throw new Error('You can only update your own posts.');
  }

  const { error: updateError } = await supabase
    .from('posts')
    .update({ status: 'resolved' })
    .eq('id', postId)
    .eq('author_uid', currentUid);

  if (updateError) {
    throw new Error('Unable to mark post as resolved.');
  }
}

export async function deletePost(
  postId: string,
  currentUid: string
): Promise<void> {
  if (!isSupabaseConfigured()) {
    deleteDemoPost(postId, currentUid);
    return;
  }

  const supabase = getSupabaseClient();
  const { data: existing, error: fetchError } = await supabase
    .from('posts')
    .select('id, author_uid')
    .eq('id', postId)
    .maybeSingle();

  if (fetchError) {
    throw new Error('Unable to delete this post right now.');
  }
  if (!existing) {
    throw new Error('This post has already been deleted.');
  }
  if (existing.author_uid !== currentUid) {
    throw new Error('You can only delete your own posts.');
  }

  const { error: deleteError } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('author_uid', currentUid);

  if (deleteError) {
    throw new Error('Unable to delete this post.');
  }
}

async function fetchCandidatePosts(filter: PostFilter): Promise<Post[]> {
  if (!isSupabaseConfigured()) {
    return getDemoPosts(filter);
  }

  const supabase = getSupabaseClient();
  let query = supabase
    .from('posts')
    .select(
      'id, type, image_url, image_signature, description, author_uid, author_username, status, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (filter !== 'all') {
    query = query.eq('type', filter);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error('Unable to search posts right now.');
  }

  return (data ?? []).map((row) => rowToPost(row as Record<string, unknown>));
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
