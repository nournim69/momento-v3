import { useState, useEffect } from 'react';
import { getUsersByUids } from '../../lib/firestore';
import { UserDoc } from '../../types';
import { Spinner } from '../ui/Spinner';

interface GuestListProps {
  eventId: string;
  guestUids: string[] | undefined;
}

export function GuestList({ guestUids }: GuestListProps) {
  const [guests, setGuests] = useState<UserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const safeUids = guestUids ?? [];

  useEffect(() => {
    if (safeUids.length === 0) {
      setGuests([]);
      setLoading(false);
      return;
    }
    getUsersByUids(safeUids)
      .then(setGuests)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [safeUids.length]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (guests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-3">👥</div>
        <p className="font-semibold text-gray-600">No guests yet</p>
        <p className="text-sm text-gray-400 mt-1">Share the invite link so guests can join.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-400 mb-4">{guests.length} {guests.length === 1 ? 'guest' : 'guests'} joined</p>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        {guests.map((guest) => {
          const name = guest.displayName || guest.email || 'Guest';
          return (
            <div key={guest.uid} className="flex items-center gap-3 px-5 py-3.5">
              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-200 to-purple-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {guest.photoURL ? (
                  <img src={guest.photoURL} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-white">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{name}</p>
                <p className="text-xs text-gray-400 truncate">{guest.email}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
