import imageCompression from 'browser-image-compression';

export async function compressImage(file: File): Promise<File> {
  // Skip compression for small files (under 1MB)
  if (file.size <= 1024 * 1024) {
    return file;
  }

  try {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };
    return await imageCompression(file, options);
  } catch (err) {
    console.warn('Image compression failed, using original file:', err);
    return file;
  }
}
