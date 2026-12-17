import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { IMAGE_UPLOAD_CONFIG } from '../config';
import { getFirebaseStorage } from './firebase';

/**
 * Resizes and compresses a selected image File in-browser using Canvas
 * (max width 1080px, JPEG quality 0.7) before uploading to Firebase Storage.
 */
async function compressImageFile(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const scale =
      img.width > IMAGE_UPLOAD_CONFIG.maxWidth
        ? IMAGE_UPLOAD_CONFIG.maxWidth / img.width
        : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image compression is not supported in this browser.');
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', IMAGE_UPLOAD_CONFIG.compressQuality)
    );

    if (!blob) {
      throw new Error('Could not compress the selected image.');
    }
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function compressImageToDataUrl(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  onProgress?.(20);
  const blob = await compressImageFile(file);
  onProgress?.(70);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      onProgress?.(100);
      resolve(String(reader.result ?? ''));
    };
    reader.onerror = () => reject(new Error('Could not read compressed image.'));
    reader.readAsDataURL(blob);
  });
}

export async function compressAndUploadImage(params: {
  file: File;
  folder: 'posts' | 'reports';
  uid: string;
  onProgress?: (percent: number) => void;
}): Promise<string> {
  const { file, folder, uid, onProgress } = params;
  onProgress?.(5);

  const blob = await compressImageFile(file);
  onProgress?.(20);

  if (blob.size > IMAGE_UPLOAD_CONFIG.maxBytes) {
    throw new Error(
      'The selected photo is larger than 5 MB even after compression.'
    );
  }

  const storage = getFirebaseStorage();
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
  const storageRef = ref(storage, `${folder}/${uid}/${filename}`);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, blob, {
      contentType: 'image/jpeg',
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const uploadFraction = snapshot.bytesTransferred / snapshot.totalBytes;
          onProgress?.(Math.min(98, Math.round(20 + uploadFraction * 78)));
        }
      },
      (error) => {
        reject(
          new Error(
            error?.message?.includes('network')
              ? 'Upload failed due to a network issue. Please try again.'
              : 'Could not upload photo. Please check your connection and try again.'
          )
        );
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          onProgress?.(100);
          resolve(downloadUrl);
        } catch {
          reject(
            new Error('Photo uploaded, but its URL could not be retrieved.')
          );
        }
      }
    );
  });
}
