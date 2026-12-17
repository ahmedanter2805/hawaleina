import { Camera, Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react';
import React, { useRef } from 'react';

interface ImageUploaderProps {
  previewUrl: string;
  onFileSelected: (file: File, previewUrl: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
}

export function ImageUploader({
  previewUrl,
  onFileSelected,
  onRemove,
  disabled = false,
  title = 'Upload a photo',
  subtitle = 'Choose an image from your device or take a clear photo with your camera.',
}: ImageUploaderProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onFileSelected(file, url);
    e.target.value = '';
  };

  return (
    <div>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative rounded-xl overflow-hidden border border-[#E3D3BC] bg-[#F6EDE0]">
          <img
            src={previewUrl}
            alt="Selected preview"
            className="w-full h-60 object-cover block"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E3D3BC] text-[#4A3426] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#FAF5EA] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={14} />
              Change
            </button>
            {onRemove ? (
              <button
                type="button"
                disabled={disabled}
                onClick={onRemove}
                aria-label="Remove photo"
                className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#FCECEC]/95 border border-[#F3C5C5] text-[#B83B3B] text-xs font-bold inline-flex items-center gap-1 shadow-sm hover:bg-[#F9DADA] cursor-pointer disabled:opacity-50"
              >
                <Trash2 size={14} />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div>
          <h3 className="m-0 mb-1 text-base font-bold text-[#4A3426]">
            {title}
          </h3>
          <p className="m-0 mb-4 text-sm text-[#6B5B4B] leading-relaxed">
            {subtitle}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={disabled}
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[124px] rounded-[16px] border-2 border-dashed border-[#8B5E3C]/40 bg-[#FAF5EA] hover:bg-[#EFE2CC]/60 p-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="w-12 h-12 rounded-full bg-[#EFE2CC] text-[#8B5E3C] inline-flex items-center justify-center">
                <ImageIcon size={22} />
              </span>
              <span className="text-sm font-bold text-[#4A3426]">
                Upload from Device
              </span>
              <span className="text-xs text-[#6B5B4B]">
                Choose a saved image
              </span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => cameraInputRef.current?.click()}
              className="min-h-[124px] rounded-[16px] border-2 border-dashed border-[#C0703A]/45 bg-[#FCEEE3]/50 hover:bg-[#FCEEE3] p-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="w-12 h-12 rounded-full bg-[#C0703A]/15 text-[#C0703A] inline-flex items-center justify-center">
                <Camera size={22} />
              </span>
              <span className="text-sm font-bold text-[#4A3426]">
                Take a Photo
              </span>
              <span className="text-xs text-[#6B5B4B]">
                Open device camera
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
