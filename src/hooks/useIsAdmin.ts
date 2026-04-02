import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEventById } from '../lib/firestore';
import { EventDoc } from '../types';

export function useIsAdmin(eventId: string | undefined) {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventDoc | null>(null);

  useEffect(() => {
    if (!eventId || !user) {
      setLoading(false);
      return;
    }

    getEventById(eventId).then((eventDoc) => {
      setEvent(eventDoc);
      if (eventDoc) {
        const admin = eventDoc.adminUid === user.uid || eventDoc.coAdminUids.includes(user.uid);
        setIsAdmin(admin);
      }
      setLoading(false);
    });
  }, [eventId, user]);

  return { isAdmin, loading, event };
}
