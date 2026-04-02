import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSongRequests } from '../../hooks/useSongRequests';
import { deleteSongRequest } from '../../lib/firestore';
import { Spinner } from '../ui/Spinner';

interface SongTableProps {
  eventId: string;
}

export function SongTable({ eventId }: SongTableProps) {
  const { songs, loading } = useSongRequests(eventId);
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

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-3">🎵</div>
        <p className="font-semibold text-gray-600">No song requests yet</p>
        <p className="text-sm text-gray-400 mt-1">Requests from guests will appear here.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Table header */}
      <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        <span>Song</span>
        <span>Artist</span>
        <span>Requested By</span>
        <span>Time</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-50">
        {songs.map((song) => {
          const time = song.submittedAt?.toDate
            ? song.submittedAt.toDate().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
            : '—';
          return (
            <div
              key={song.id}
              className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 sm:gap-4 items-center px-5 py-3.5 hover:bg-gray-50 transition-colors"
            >
              {/* Mobile: stacked; Desktop: columns */}
              <div className="sm:hidden w-9 h-9 flex items-center justify-center rounded-full bg-purple-50 text-purple-500 flex-shrink-0">
                🎵
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-800 truncate">{song.songTitle}</p>
                <p className="text-xs text-gray-400 sm:hidden">{song.artist || '—'} · {song.requesterName}</p>
              </div>
              <p className="hidden sm:block text-sm text-gray-500 truncate">{song.artist || '—'}</p>
              <p className="hidden sm:block text-sm text-gray-500 truncate">{song.requesterName}</p>

              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-gray-400 hidden sm:block">{time}</span>
                <button
                  onClick={() => handleDelete(song.id)}
                  disabled={deletingIds.has(song.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors disabled:opacity-50 p-1"
                  aria-label="Delete song request"
                >
                  {deletingIds.has(song.id) ? (
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-400">{songs.length} {songs.length === 1 ? 'request' : 'requests'} total</p>
      </div>
    </div>
  );
}
