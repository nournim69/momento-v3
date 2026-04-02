import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';
import { compressImage } from '../utils/imageCompressor';

export async function uploadPhoto(
  eventId: string,
  uid: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<{ storageUrl: string; storagePath: string }> {
  const compressed = await compressImage(file);
  const ext = file.name.split('.').pop() || 'jpg';
  const fileName = `${uid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const storagePath = `events/${eventId}/photos/${fileName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, compressed, {
      contentType: compressed.type || file.type || 'image/jpeg',
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => {
        console.error('Upload failed:', error);
        reject(error);
      },
      async () => {
        try {
          const storageUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({ storageUrl, storagePath });
        } catch (err) {
          console.error('Failed to get download URL:', err);
          reject(err);
        }
      }
    );
  });
}

export async function uploadCoverPhoto(eventId: string, file: File): Promise<string> {
  const compressed = await compressImage(file);
  const storagePath = `events/${eventId}/cover/cover.jpg`;
  const storageRef = ref(storage, storagePath);
  const uploadTask = uploadBytesResumable(storageRef, compressed);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      null,
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function deleteStorageFile(storagePath: string) {
  const storageRef = ref(storage, storagePath);
  await deleteObject(storageRef);
}
