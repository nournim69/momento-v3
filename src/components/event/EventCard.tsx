import { Link } from 'react-router-dom';
import { EventDoc } from '../../types';

interface EventCardProps {
  event: EventDoc;
}

export function EventCard({ event }: EventCardProps) {
  const formattedDate = event.date.toDate().toLocaleDateString(undefined, {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  });
  const guestCount = event.guestUids.length;

  return (
    <Link
      to={`/admin/${event.id}`}
      className="group block bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-purple-100 text-2xl group-hover:scale-110 transition-transform duration-200">
          🎉
        </div>
        <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
          {formattedDate}
        </span>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-rose-600 transition-colors duration-200">
        {event.name}
      </h3>

      {event.description && (
        <p className="text-sm text-gray-400 line-clamp-2 mb-4">{event.description}</p>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <span>👥</span>
          {guestCount} {guestCount === 1 ? 'guest' : 'guests'}
        </span>
        <span className="flex items-center gap-1">
          <span>🔑</span>
          {event.inviteCode}
        </span>
      </div>
    </Link>
  );
}
