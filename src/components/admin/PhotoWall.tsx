import { useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { usePhotos } from '../../hooks/usePhotos';
import { deletePhoto } from '../../lib/firestore';
import { deleteStorageFile } from '../../lib/storage';
import { PhotoDoc } from '../../types';
import { Spinner } from '../ui/Spinner';
import { PhotoLightbox } from '../photos/PhotoLightbox';

interface PhotoWallProps {
  eventId: string;
}

export function PhotoWall({ eventId }: PhotoWallProps) {
  const { photos, loading } = usePhotos(eventId);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const handleDelete = async (photo: PhotoDoc) => {
    setDeletingIds((prev) => new Set(prev).add(photo.id));
    try {
      await deleteStorageFile(photo.storagePath);
      await deletePhoto(eventId, photo.id);
      toast.success('Photo deleted.');
    } catch {
      toast.error('Failed to delete photo.');
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(photo.id);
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

  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-3">🖼️</div>
        <p className="font-semibold text-gray-600">No photos yet</p>
        <p className="text-sm text-gray-400 mt-1">Photos shared by guests will appear here in real time.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className={clsx(
              'relative group aspect-square overflow-hidden rounded-2xl bg-gray-100',
              'animate-in fade-in duration-300'
            )}
          >
            <img
              src={photo.storageUrl}
              alt={photo.caption || 'Event photo'}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
              loading="lazy"
              onClick={() => setLightboxIndex(index)}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 rounded-2xl" />
            {/* Uploader name */}
            <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <p className="text-white text-xs font-medium truncate drop-shadow-sm">
                {photo.uploaderName}
              </p>
            </div>
            {/* Delete button */}
            <button
              onClick={() => handleDelete(photo)}
              disabled={deletingIds.has(photo.id)}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center disabled:opacity-50"
              aria-label="Delete photo"
            >
              {deletingIds.has(photo.id) ? (
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        ))}
      </div>

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
