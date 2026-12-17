import { AlertCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { ImageUploader } from './ImageUploader';
import { Input, TextAreaField } from './Input';

interface PhotoAndDescriptionProps {
  descriptionLabel: string;
  descriptionPlaceholder: string;
  submitLabel?: string;
  showLocationField?: boolean;
  locationLabel?: string;
  locationPlaceholder?: string;
  pickerTitle?: string;
  pickerSubtitle?: string;
  onSubmit: (payload: {
    imageFile: File;
    description: string;
    location: string;
    onProgress: (percent: number) => void;
  }) => Promise<void>;
}

export function PhotoAndDescription({
  descriptionLabel,
  descriptionPlaceholder,
  submitLabel = 'Submit',
  showLocationField = false,
  locationLabel = 'Location (building, floor, room)',
  locationPlaceholder = 'Optional: e.g. Building B, Floor 2, Hall 203',
  pickerTitle,
  pickerSubtitle,
  onSubmit,
}: PhotoAndDescriptionProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelected = (file: File, url: string) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(url);
    setError('');
  };

  const handleRemovePhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!imageFile) {
      setError('Please upload or capture a photo first.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please enter a description of at least 10 characters.');
      return;
    }

    try {
      setSubmitting(true);
      setProgress(0);
      await onSubmit({
        imageFile,
        description: description.trim(),
        location: location.trim(),
        onProgress: setProgress,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ImageUploader
          previewUrl={previewUrl}
          onFileSelected={handleFileSelected}
          onRemove={handleRemovePhoto}
          disabled={submitting}
          title={pickerTitle}
          subtitle={pickerSubtitle}
        />

        <div className="pt-2">
          <TextAreaField
            id="photo-desc-input"
            label={descriptionLabel}
            placeholder={descriptionPlaceholder}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError('');
            }}
            disabled={submitting}
            maxLength={500}
            helperText={`${description.trim().length}/500 characters (min 10)`}
          />

          {showLocationField ? (
            <Input
              id="photo-loc-input"
              type="text"
              label={locationLabel}
              placeholder={locationPlaceholder}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={submitting}
              maxLength={120}
            />
          ) : null}
        </div>

        {error ? (
          <div className="flex items-center gap-2 rounded-xl bg-[#FCECEC] text-[#B83B3B] px-3.5 py-2.5 text-sm font-semibold">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {submitting ? (
          <div>
            <div className="h-2 rounded-full bg-[#EFE2CC] overflow-hidden">
              <div
                className="h-full bg-[#8B5E3C] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#6B5B4B] text-center font-medium">
              Compressing & uploading photo... {progress}%
            </p>
          </div>
        ) : null}

        <Button type="submit" disabled={submitting} fullWidth size="lg">
          {submitting ? 'Submitting...' : submitLabel}
        </Button>
      </form>
    </Card>
  );
}
