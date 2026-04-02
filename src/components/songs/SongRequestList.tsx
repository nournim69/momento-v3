import { useState } from 'react';
import toast from 'react-hot-toast';
import { deleteSongRequest } from '../../lib/firestore';
import { SongRequestDoc } from '../../types';

interface SongRequestListProps {
  eventId: string;
  songs: SongRequestDoc[];
  currentUid?: string;
}

export function SongRequestList({ eventId, songs, currentUid }: SongRequestListProps) {
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const handleDelete = async (songId: string) => {
    setDeletingIds((prev) => new Set(prev).add(songId));
    try {
      await deleteSongRequest(eventId, songId);
      toast.success('Song request removed.');
    } catch {
      toast.error('Failed to remove song request.');
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(songId);
        return next;
      });
    }
  };

  if (songs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center bg-white rounded-2xl border border-gray-100">
        <div className="text-4xl mb-2">🎵</div>
        <p className="text-gray-500 font-medium">No song requests yet</p>
        <p className="text-sm text-gray-400 mt-1">Be the first to request a song!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {songs.map((song) => (
        <div
          key={song.id}
          className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100"
        >
          <div className="w-9 h-9 flex items-center justify-center rounded-full bg-purple-50 text-purple-500 text-base flex-shrink-0">
            🎵
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800 truncate">{song.songTitle}</p>
            <p className="text-sm text-gray-400 truncate">
              {song.artist ? `${song.artist} · ` : ''}
              <span className="text-gray-400">{song.requesterName}</span>
            </p>
          </div>
          {currentUid === song.requesterUid && (
            <button
              onClick={() => handleDelete(song.id)}
              disabled={deletingIds.has(song.id)}
              className="text-gray-300 hover:text-red-400 transition-colors disabled:opacity-50 flex-shrink-0 p-1"
              aria-label="Remove request"
            >
              {deletingIds.has(song.id) ? (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
