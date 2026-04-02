import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SongRequestDoc } from '../types';

export function useSongRequests(eventId: string | undefined) {
  const [songs, setSongs] = useState<SongRequestDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const unsubscribe = onSnapshot(
      collection(db, 'events', eventId, 'songRequests'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as SongRequestDoc[];
        data.sort((a, b) => {
          const aTime = a.submittedAt?.toMillis?.() ?? 0;
          const bTime = b.submittedAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setSongs(data);
        setLoading(false);
      },
      (error) => {
        console.error('Song requests listener error:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [eventId]);

  return { songs, loading };
}
