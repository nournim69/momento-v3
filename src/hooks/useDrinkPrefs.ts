import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DrinkPrefDoc } from '../types';

export function useDrinkPrefs(eventId: string | undefined) {
  const [prefs, setPrefs] = useState<DrinkPrefDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const unsubscribe = onSnapshot(
      collection(db, 'events', eventId, 'drinkPreferences'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => doc.data()) as DrinkPrefDoc[];
        setPrefs(data);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [eventId]);

  return { prefs, loading };
}
