type ImageSize =
  | 'original'      // Оригинальный размер
  | 'cover_small'     // 90x128 
  | 'cover_big'       // 264x374
  | 'cover_big_2x'    // 528x704
  | 'screenshot_med'  // 569x320 
  | 'screenshot_big'  // 889x500
  | 'screenshot_huge' // 1280x720
  | '1080p'           // 1920x1080
  | '720p'            // 1280x720
  | 'thumb';          // 90x90

// Источник для next/image — 1080p, не original: оригинал бывает 50+ МБ, и тогда оптимизатор не ресайзит его
export function buildImageUrl(imageId: string, size: ImageSize = 'cover_big'): string {
  return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}
