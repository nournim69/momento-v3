import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSuperAdmin } from '../auth/SuperAdminGuard';

export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">&#127881;</span>
              <span className="font-display text-xl font-semibold text-primary-700">Momento</span>
            </Link>
            <nav className="flex items-center gap-4">
              {user ? (
                <>
                  {isSuperAdmin(user.email) && (
                    <Link to="/superadmin" className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors">
                      Dev Panel
                    </Link>
                  )}
                  <Link to="/admin" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                    My Events
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Sign Out
                  </button>
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-medium">
                    {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || '?'}
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm !px-4 !py-2">
                    Get Started
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
          Momento &mdash; Making every event memorable
        </div>
      </footer>
    </div>
  );
}
