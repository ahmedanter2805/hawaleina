import {
  CloudOff,
  Inbox as InboxIcon,
  Layers,
  PlusCircle,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { PostCard } from '../components/PostCard';
import { FEED_PAGE_SIZE } from '../config';
import { useAuth } from '../context/AuthContext';
import { useUnreadCount } from '../hooks/useUnreadCount';
import {
  deletePost,
  markPostResolved,
  PostFilter,
  subscribeToPosts,
} from '../services/posts';
import { Post } from '../types';

const FILTERS: { key: PostFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lost', label: 'Lost' },
  { key: 'found', label: 'Found' },
];

export function LostFoundFeed() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const totalUnread = useUnreadCount();

  const [filter, setFilter] = useState<PostFilter>('all');
  const [pageLimit, setPageLimit] = useState(FEED_PAGE_SIZE);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsubscribe = subscribeToPosts({
      filter,
      pageLimit,
      onUpdate: (items) => {
        setPosts(items);
        setLoading(false);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
    });

    return () => unsubscribe();
  }, [filter, pageLimit, refreshKey]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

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
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Could not update post.');
    }
  };

  const handleDeletePost = async (post: Post) => {
    if (!user) return;
    try {
      await deletePost(post.id, user.uid);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Could not delete post.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-[20px] bg-[#EFE2CC] border border-[#E3D3BC] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
            Lost &amp; Found
          </h1>
          <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
            Browse campus posts, recover lost items, or contact finders directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button onClick={() => navigate('/lost-found/post')}>
            <PlusCircle size={17} />
            Post Item
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/lost-found/search')}
          >
            <Search size={17} />
            Search
          </Button>
          <Button variant="secondary" onClick={() => navigate('/inbox')}>
            <InboxIcon size={17} />
            Inbox
            {totalUnread > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-[#C0703A] text-white text-xs font-extrabold">
                {totalUnread > 99 ? '99+' : totalUnread}
              </span>
            ) : null}
          </Button>
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh feed"
            title="Refresh"
            className="w-11 h-11 rounded-full bg-white border border-[#E3D3BC] text-[#4A3426] hover:bg-[#FAF5EA] inline-flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </section>

      {/* Filter Chips */}
      <div className="flex items-center gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setPageLimit(FEED_PAGE_SIZE);
              setFilter(item.key);
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-bold border transition-colors cursor-pointer ${
              filter === item.key
                ? 'bg-[#8B5E3C] border-[#8B5E3C] text-white'
                : 'bg-white border-[#E3D3BC] text-[#6B5B4B] hover:bg-[#EFE2CC]/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Feed Body */}
      {loading && posts.length === 0 ? (
        <Loading message="Loading campus feed..." />
      ) : error && posts.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CloudOff size={30} />}
            title="Could not load feed"
            subtitle={error}
            actionLabel="Retry"
            onAction={handleRefresh}
          />
        </Card>
      ) : posts.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Layers size={30} />}
            title="No posts yet. Be the first to post."
            subtitle="Click Post Item above to report a lost or found item on campus."
            actionLabel="Create a Post"
            onAction={() => navigate('/lost-found/post')}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUid={user?.uid ?? ''}
                onMessageAuthor={handleMessageAuthor}
                onMarkResolved={handleMarkResolved}
                onDeletePost={handleDeletePost}
              />
            ))}
          </div>

          {posts.length >= pageLimit ? (
            <div className="flex justify-center">
              <Button
                variant="secondary"
                onClick={() => setPageLimit((prev) => prev + FEED_PAGE_SIZE)}
              >
                Load more posts
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
