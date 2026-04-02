import { PhotoDoc } from '../../types';

interface PhotoCardProps {
  photo: PhotoDoc;
  onClick: () => void;
}

export function PhotoCard({ photo, onClick }: PhotoCardProps) {
  return (
    <button
      onClick={onClick}
      className="relative group aspect-square overflow-hidden rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-rose-400"
    >
      <img
        src={photo.storageUrl}
        alt={photo.caption || 'Event photo'}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 rounded-2xl" />
      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <p className="text-white text-xs font-medium truncate drop-shadow-sm">
          {photo.uploaderName}
        </p>
      </div>
    </button>
  );
}
