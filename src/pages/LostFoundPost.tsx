import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhotoAndDescription } from '../components/PhotoAndDescription';
import { useAuth } from '../context/AuthContext';
import { createPost } from '../services/posts';
import { PostType } from '../types';

export function LostFoundPost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [postType, setPostType] = useState<PostType>('lost');

  const handleSubmit = async ({
    imageFile,
    description,
    onProgress,
  }: {
    imageFile: File;
    description: string;
    location: string;
    onProgress: (percent: number) => void;
  }) => {
    if (!user) {
      throw new Error('Please log in again before posting.');
    }

    await createPost({
      type: postType,
      imageFile,
      description,
      authorUid: user.uid,
      authorUsername: user.username,
      onProgress,
    });

    navigate('/lost-found', { replace: true });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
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
          Create Lost &amp; Found Post
        </h1>
        <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
          Upload a clear photo and describe the item so campus members can help.
        </p>
      </div>

      <div>
        <div className="text-sm font-bold text-[#4A3426] mb-2">
          1. Select post type
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPostType('lost')}
            className={`rounded-[16px] border-2 p-4 text-left transition-colors cursor-pointer ${
              postType === 'lost'
                ? 'border-[#C0703A] bg-[#FCEEE3]'
                : 'border-[#E3D3BC] bg-white hover:bg-[#FAF5EA]'
            }`}
          >
            <div className="text-base font-extrabold text-[#4A3426]">Lost</div>
            <div className="text-xs text-[#6B5B4B] mt-0.5">
              I lost something
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPostType('found')}
            className={`rounded-[16px] border-2 p-4 text-left transition-colors cursor-pointer ${
              postType === 'found'
                ? 'border-[#2E7D4F] bg-[#E6F4EC]'
                : 'border-[#E3D3BC] bg-white hover:bg-[#FAF5EA]'
            }`}
          >
            <div className="text-base font-extrabold text-[#4A3426]">Found</div>
            <div className="text-xs text-[#6B5B4B] mt-0.5">
              I found something
            </div>
          </button>
        </div>
      </div>

      <div>
        <div className="text-sm font-bold text-[#4A3426] mb-2">
          2. Photo &amp; description
        </div>
        <PhotoAndDescription
          descriptionLabel="Description"
          descriptionPlaceholder={
            postType === 'lost'
              ? 'Describe what you lost: color, brand, where you last saw it.'
              : 'Describe what you found and where you found it.'
          }
          submitLabel="Publish Post"
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
