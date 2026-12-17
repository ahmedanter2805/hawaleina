import {
  ArrowLeft,
  Camera,
  CloudOff,
  Image as ImageIcon,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { PostCard } from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import {
  deletePost,
  markPostResolved,
  PostFilter,
  searchPosts,
  searchPostsByImage,
  SimilarPostMatch,
} from '../services/posts';
import { Post } from '../types';

const FILTERS: { key: PostFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lost', label: 'Lost' },
  { key: 'found', label: 'Found' },
];

type SearchMode = 'text' | 'photo';

export function LostFoundSearch() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mode, setMode] = useState<SearchMode>('text');
  const [queryText, setQueryText] = useState('');
  const [filter, setFilter] = useState<PostFilter>('all');
  const [results, setResults] = useState<SimilarPostMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [queryImageFile, setQueryImageFile] = useState<File | null>(null);
  const [queryImagePreview, setQueryImagePreview] = useState('');
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (queryImagePreview) URL.revokeObjectURL(queryImagePreview);
    };
  }, [queryImagePreview]);

  useEffect(() => {
    if (mode !== 'text') return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');
        const items = await searchPosts({ queryText, filter });
        if (!cancelled) {
          setResults(items.map((post) => ({ post, similarity: -1 })));
        }
      } catch {
        if (!cancelled) {
          setError('Search failed. Please check your internet connection.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, queryText, filter]);

  useEffect(() => {
    if (mode !== 'photo') return;
    if (!queryImageFile) {
      setResults([]);
      setError('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    const runVisualSearch = async () => {
      try {
        setLoading(true);
        setError('');
        const matches = await searchPostsByImage({
          imageFile: queryImageFile,
          filter,
        });
        if (!cancelled) setResults(matches);
      } catch {
        if (!cancelled) {
          setError('Could not analyze this photo. Please try another image.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void runVisualSearch();
    return () => {
      cancelled = true;
    };
  }, [mode, queryImageFile, filter]);

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (queryImagePreview) URL.revokeObjectURL(queryImagePreview);
    setQueryImageFile(file);
    setQueryImagePreview(URL.createObjectURL(file));
    setMode('photo');
    e.target.value = '';
  };

  const clearPhoto = () => {
    if (queryImagePreview) URL.revokeObjectURL(queryImagePreview);
    setQueryImageFile(null);
    setQueryImagePreview('');
    setResults([]);
  };

  const handleMessageAuthor = (post: Post) => {
    if (!user || post.authorUid === user.uid) return;
    navigate(`/chat/${post.authorUid}`, {
      state: {
        otherUid: post.authorUid,
        otherUsername: post.authorUsername,
        postRef: {
          postId: post.id,
          type: post.type,
          imageUrl: post.imageUrl,
          description: post.description,
        },
      },
    });
  };

  const handleMarkResolved = async (post: Post) => {
    if (!user) return;
    try {
      await markPostResolved(post.id, user.uid);
      setResults((prev) =>
        prev.map((item) =>
          item.post.id === post.id
            ? { ...item, post: { ...item.post, status: 'resolved' } }
            : item
        )
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Could not update post.');
    }
  };

  const handleDeletePost = async (post: Post) => {
    if (!user) return;
    try {
      await deletePost(post.id, user.uid);
      setResults((prev) => prev.filter((item) => item.post.id !== post.id));
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Could not delete post.');
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoSelected}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoSelected}
        className="hidden"
      />

      <div>
        <button
          type="button"
          onClick={() => navigate('/lost-found')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] bg-transparent border-none p-0 mb-3 cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back to Lost &amp; Found
        </button>
        <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
          Search Lost &amp; Found
        </h1>
        <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
          Search by keywords or upload a photo to find visually similar items.
        </p>
      </div>

      <Card className="p-5 space-y-4">
        {/* Search Mode Switcher */}
        <div className="inline-flex rounded-full bg-[#EFE2CC] p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'text'
                ? 'bg-[#8B5E3C] text-white'
                : 'text-[#4A3426] hover:bg-white/60'
            }`}
          >
            <Search size={15} />
            By Keywords
          </button>
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'photo'
                ? 'bg-[#8B5E3C] text-white'
                : 'text-[#4A3426] hover:bg-white/60'
            }`}
          >
            <Sparkles size={15} />
            By Photo
          </button>
        </div>

        {mode === 'text' ? (
          <div className="flex items-center min-h-[48px] rounded-full bg-[#FAF5EA] border border-[#E3D3BC] focus-within:border-[#8B5E3C] px-4 gap-2">
            <Search size={18} className="text-[#6B5B4B] flex-shrink-0" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search e.g. black backpack, keys, water bottle..."
              autoFocus
              className="w-full bg-transparent border-none outline-none py-2.5 text-[15px] text-[#2E2118] placeholder:text-[#6B5B4B]/70"
            />
            {queryText ? (
              <button
                type="button"
                onClick={() => setQueryText('')}
                aria-label="Clear search"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#6B5B4B] hover:bg-[#EFE2CC] cursor-pointer"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
        ) : queryImagePreview ? (
          <div className="flex items-center justify-between gap-4 rounded-xl bg-[#FAF5EA] border border-[#E3D3BC] p-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={queryImagePreview}
                alt="Query item"
                className="w-16 h-16 rounded-xl object-cover border border-[#E3D3BC] flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#4A3426]">
                  Visual similarity search active
                </div>
                <div className="text-xs text-[#6B5B4B] mt-0.5">
                  Showing posts that visually match your selected photo.
                </div>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={clearPhoto}>
              Clear Photo
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button onClick={() => cameraInputRef.current?.click()}>
              <Camera size={17} />
              Take Photo
            </Button>
            <Button
              variant="secondary"
              onClick={() => galleryInputRef.current?.click()}
            >
              <ImageIcon size={17} />
              Upload Photo from Device
            </Button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`min-h-[36px] px-4 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                filter === item.key
                  ? 'bg-[#4A3426] border-[#4A3426] text-white'
                  : 'bg-white border-[#E3D3BC] text-[#6B5B4B] hover:bg-[#EFE2CC]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <Loading
          message={
            mode === 'photo'
              ? 'Finding visually similar items...'
              : 'Searching posts...'
          }
        />
      ) : error ? (
        <Card>
          <EmptyState
            icon={<CloudOff size={30} />}
            title="Search unavailable"
            subtitle={error}
          />
        </Card>
      ) : mode === 'photo' && !queryImageFile ? (
        <Card>
          <EmptyState
            icon={<Sparkles size={30} />}
            title="Search by photo"
            subtitle="Take or upload a photo of an item to find visually similar Lost or Found posts."
            actionLabel="Upload Photo"
            onAction={() => galleryInputRef.current?.click()}
          />
        </Card>
      ) : results.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search size={30} />}
            title="No results found"
            subtitle={
              mode === 'photo'
                ? 'No visually similar posts matched this photo. Try switching the Lost / Found filter or searching by keywords.'
                : 'Try different keywords or switch the Lost / Found filter.'
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {results.map(({ post, similarity }) => (
            <PostCard
              key={post.id}
              post={post}
              currentUid={user?.uid ?? ''}
              similarityScore={similarity >= 0 ? similarity : undefined}
              onMessageAuthor={handleMessageAuthor}
              onMarkResolved={handleMarkResolved}
              onDeletePost={handleDeletePost}
            />
          ))}
        </div>
      )}
    </div>
  );
}
