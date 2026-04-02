import { ReactNode } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import { Spinner } from '../ui/Spinner';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { eventId } = useParams<{ eventId: string }>();
  const { isAdmin, loading } = useIsAdmin(eventId);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
