import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PhotoDoc } from '../types';

export function usePhotos(eventId: string | undefined) {
  const [photos, setPhotos] = useState<PhotoDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const unsubscribe = onSnapshot(
      collection(db, 'events', eventId, 'photos'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as PhotoDoc[];
        data.sort((a, b) => {
          const aTime = a.uploadedAt?.toMillis?.() ?? 0;
          const bTime = b.uploadedAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setPhotos(data);
        setLoading(false);
      },
      (error) => {
        console.error('Photos listener error:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [eventId]);

  return { photos, loading };
}
