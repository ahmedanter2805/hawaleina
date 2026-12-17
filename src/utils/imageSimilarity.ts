/**
 * Client-side visual similarity helpers for Lost & Found photo search.
 * Combines an 8x8 grayscale dHash (structure) with a compact RGB color histogram
 * so uploaded/captured photos can be matched against existing posts without any backend ML service.
 */

const DHASH_W = 9;
const DHASH_H = 8;
const DHASH_BITS = (DHASH_W - 1) * DHASH_H; // 64 bits
const COLOR_SAMPLE_SIZE = 24;
const COLOR_BINS = 12; // 4 bins per R, G, B channel

function loadImage(src: string, useCors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image for visual matching.'));
    img.src = src;
  });
}

function extractSignatureFromImage(img: HTMLImageElement): number[] {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas is not available in this browser.');
  }

  // 1) Structure: 9x8 grayscale dHash
  canvas.width = DHASH_W;
  canvas.height = DHASH_H;
  ctx.drawImage(img, 0, 0, DHASH_W, DHASH_H);
  const grayData = ctx.getImageData(0, 0, DHASH_W, DHASH_H).data;

  const luma = (idx: number) =>
    0.299 * grayData[idx] + 0.587 * grayData[idx + 1] + 0.114 * grayData[idx + 2];

  const signature: number[] = [];
  for (let y = 0; y < DHASH_H; y += 1) {
    for (let x = 0; x < DHASH_W - 1; x += 1) {
      const leftIdx = (y * DHASH_W + x) * 4;
      const rightIdx = (y * DHASH_W + x + 1) * 4;
      signature.push(luma(leftIdx) > luma(rightIdx) ? 1 : 0);
    }
  }

  // 2) Color histogram: 4 buckets each for R, G, B (12 normalized floats)
  canvas.width = COLOR_SAMPLE_SIZE;
  canvas.height = COLOR_SAMPLE_SIZE;
  ctx.drawImage(img, 0, 0, COLOR_SAMPLE_SIZE, COLOR_SAMPLE_SIZE);
  const colorData = ctx.getImageData(0, 0, COLOR_SAMPLE_SIZE, COLOR_SAMPLE_SIZE).data;

  const bins = new Array<number>(COLOR_BINS).fill(0);
  const pixelCount = COLOR_SAMPLE_SIZE * COLOR_SAMPLE_SIZE;

  for (let i = 0; i < colorData.length; i += 4) {
    const rBin = Math.min(3, Math.floor(colorData[i] / 64));
    const gBin = Math.min(3, Math.floor(colorData[i + 1] / 64));
    const bBin = Math.min(3, Math.floor(colorData[i + 2] / 64));
    bins[rBin] += 1;
    bins[4 + gBin] += 1;
    bins[8 + bBin] += 1;
  }

  for (let b = 0; b < COLOR_BINS; b += 1) {
    // Each channel sums to 1.0, total across 3 channels sums to 3.0
    signature.push(Number((bins[b] / pixelCount).toFixed(4)));
  }

  return signature;
}

export async function computeImageSignatureFromFile(file: File): Promise<number[]> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl, false);
    return extractSignatureFromImage(img);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function computeImageSignatureFromUrl(url: string): Promise<number[] | null> {
  if (!url) return null;
  try {
    const isDataOrBlob = url.startsWith('data:') || url.startsWith('blob:');
    const img = await loadImage(url, !isDataOrBlob);
    return extractSignatureFromImage(img);
  } catch {
    return null;
  }
}

/**
 * Computes similarity percentage (0..100) between two image signatures.
 */
export function compareImageSignatures(sigA: number[], sigB: number[]): number {
  const expectedLen = DHASH_BITS + COLOR_BINS;
  if (sigA.length < expectedLen || sigB.length < expectedLen) {
    return 0;
  }

  let matchingBits = 0;
  for (let i = 0; i < DHASH_BITS; i += 1) {
    if (sigA[i] === sigB[i]) {
      matchingBits += 1;
    }
  }
  const structureSim = matchingBits / DHASH_BITS;

  // Histogram intersection across R, G, B channels (max intersection = 3.0)
  let intersection = 0;
  for (let i = DHASH_BITS; i < expectedLen; i += 1) {
    intersection += Math.min(sigA[i], sigB[i]);
  }
  const colorSim = Math.min(1, intersection / 3);

  const combined = 0.55 * structureSim + 0.45 * colorSim;
  return Math.round(combined * 100);
}
