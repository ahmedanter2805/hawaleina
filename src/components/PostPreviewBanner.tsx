import { PostSnapshotRef } from '../types';

export function PostPreviewBanner({ postRef }: { postRef: PostSnapshotRef }) {
  const isLost = postRef.type === 'lost';
  return (
    <div className="flex items-center gap-3 bg-white border border-[#E3D3BC] rounded-[16px] p-3 shadow-sm">
      {postRef.imageUrl ? (
        <img
          src={postRef.imageUrl}
          alt={postRef.type}
          className="w-14 h-14 rounded-xl object-cover bg-[#F6EDE0] flex-shrink-0"
        />
      ) : null}
      <div className="min-w-0 flex-1">
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-1 ${
            isLost
              ? 'bg-[#FCEEE3] text-[#B55B24]'
              : 'bg-[#E6F4EC] text-[#2E7D4F]'
          }`}
        >
          {isLost ? 'Lost item' : 'Found item'}
        </span>
        <p className="m-0 text-sm font-medium text-[#2E2118] line-clamp-2">
          {postRef.description}
        </p>
      </div>
    </div>
  );
}
