import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-white to-purple-50 px-6 text-center">
      <div className="text-8xl mb-6">🎉</div>
      <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-purple-500 mb-4">
        404
      </h1>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Page not found</h2>
      <p className="text-gray-500 mb-8 max-w-sm">
        Looks like this page wandered off the dance floor. Let's get you back to the celebration!
      </p>
      <Link
        to="/"
        className="px-8 py-3 text-base font-semibold text-white bg-gradient-to-r from-rose-500 to-purple-600 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      >
        Back to Home
      </Link>
    </div>
  );
}
