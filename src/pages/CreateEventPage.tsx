import { useNavigate } from 'react-router-dom';
import { CreateEventForm } from '../components/event/CreateEventForm';

export default function CreateEventPage() {
  const navigate = useNavigate();

  const handleCreated = (eventId: string) => {
    navigate(`/admin/${eventId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Create a New Event</h1>
          <p className="text-gray-500">Fill in the details below and we'll set everything up.</p>
        </div>
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
          <CreateEventForm onCreated={handleCreated} />
        </div>
      </div>
    </div>
  );
}
