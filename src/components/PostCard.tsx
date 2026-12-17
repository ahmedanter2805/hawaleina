import { CheckCircle2, MessageCircle, Trash2 } from 'lucide-react';
import { Post } from '../types';
import { formatRelativeTime, getInitials } from '../utils/format';
import { Button } from './Button';
import { Card } from './Card';

interface PostCardProps {
  post: Post;
  currentUid: string;
  similarityScore?: number;
  onMessageAuthor: (post: Post) => void;
  onMarkResolved: (post: Post) => void;
  onDeletePost: (post: Post) => void;
}

export function PostCard({
  post,
  currentUid,
  similarityScore,
  onMessageAuthor,
  onMarkResolved,
  onDeletePost,
}: PostCardProps) {
  const isMine = post.authorUid === currentUid;
  const isResolved = post.status === 'resolved';
  const isLost = post.type === 'lost';

  const handleOpenChat = () => {
    if (isMine) return;
    onMessageAuthor(post);
  };

  const handleDeleteClick = () => {
    if (
      window.confirm(
        'Delete post?\nAre you sure you want to permanently remove this post?'
      )
    ) {
      onDeletePost(post);
    }
  };

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-[0_12px_28px_rgba(74,52,38,0.11)]">
      <div>
        {/* Top Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={handleOpenChat}
            disabled={isMine}
            className={`flex items-center gap-2.5 bg-transparent border-none p-0 text-left min-w-0 ${
              isMine ? 'cursor-default' : 'cursor-pointer group'
            }`}
          >
            <span className="w-10 h-10 rounded-full bg-[#EFE2CC] border border-[#E3D3BC] text-[#4A3426] font-extrabold text-xs inline-flex items-center justify-center flex-shrink-0">
              {getInitials(post.authorUsername)}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[#4A3426] truncate group-hover:underline">
                @{post.authorUsername}
              </span>
              <span className="block text-xs text-[#6B5B4B]">
                {formatRelativeTime(post.createdAt)}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {typeof similarityScore === 'number' ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#C0703A] text-white">
                {similarityScore}% match
              </span>
            ) : null}

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                isLost
                  ? 'bg-[#FCEEE3] text-[#B55B24]'
                  : 'bg-[#E6F4EC] text-[#2E7D4F]'
              }`}
            >
              {isLost ? 'Lost' : 'Found'}
            </span>

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                isResolved
                  ? 'bg-[#E6F4EC] text-[#2E7D4F]'
                  : 'bg-[#EFE2CC] text-[#4A3426]'
              }`}
            >
              {isResolved ? 'Resolved' : 'Open'}
            </span>
          </div>
        </div>

        {/* Photo */}
        {post.imageUrl ? (
          <img
            src={post.imageUrl}
            alt={`${post.type} item`}
            loading="lazy"
            className="w-full h-56 object-cover rounded-xl bg-[#F6EDE0] border border-[#EDE0CE] mb-3 block"
          />
        ) : null}

        {/* Description */}
        <p className="m-0 mb-4 text-[15px] leading-relaxed text-[#2E2118] whitespace-pre-wrap">
          {post.description}
        </p>
      </div>

      {/* Actions */}
      {!isMine && !isResolved ? (
        <Button onClick={handleOpenChat} fullWidth>
          <MessageCircle size={17} />
          Message @{post.authorUsername}
        </Button>
      ) : null}

      {isMine ? (
        <div className="flex items-center gap-2 border-t border-[#EDE0CE] pt-3">
          {!isResolved ? (
            <button
              type="button"
              onClick={() => onMarkResolved(post)}
              className="flex-1 min-h-[40px] px-3 py-2 rounded-full bg-[#E6F4EC] text-[#2E7D4F] hover:bg-[#D5ECDF] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCircle2 size={16} />
              Mark as Resolved
            </button>
          ) : (
            <span className="flex-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#2E7D4F]">
              <CheckCircle2 size={16} />
              Marked Resolved
            </span>
          )}

          <button
            type="button"
            onClick={handleDeleteClick}
            className="min-h-[40px] px-4 py-2 rounded-full bg-[#FCECEC] text-[#B83B3B] hover:bg-[#F9DADA] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      ) : null}
    </Card>
  );
}
