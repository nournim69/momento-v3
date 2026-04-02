import { useState } from 'react';
import { PhotoDoc } from '../../types';
import { PhotoCard } from './PhotoCard';
import { PhotoLightbox } from './PhotoLightbox';

interface PhotoGridProps {
  photos: PhotoDoc[];
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-5xl mb-3">🖼️</div>
        <p className="font-semibold text-gray-600">No photos yet</p>
        <p className="text-sm text-gray-400 mt-1">Be the first to share a moment!</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            onClick={() => setLightboxIndex(index)}
          />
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
