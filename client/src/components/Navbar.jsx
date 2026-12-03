import { Link, NavLink } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const {
    readingListCount,
    clearList,
  } = useReadingList();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="bg-gray-900 px-6 py-4 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="text-xl font-bold">
          Library Management
        </Link>

        <div className="flex items-center gap-5">
          <NavLink to="/" className="hover:text-blue-300">
            Home
          </NavLink>

          <span className="font-medium">
            Reading List ({readingListCount})
          </span>

          {readingListCount > 0 && (
            <button
              onClick={clearList}
              className="rounded bg-gray-600 px-3 py-2 text-sm hover:bg-gray-700"
            >
              Clear List
            </button>
          )}

          {isAuthenticated ? (
            <>
              <NavLink
                to="/space-booking"
                className="hover:text-blue-300"
              >
                Book a Space
              </NavLink>

              <span className="text-sm text-gray-300">
                {user?.name}
              </span>

              <button
                onClick={logout}
                className="rounded bg-red-600 px-3 py-2 hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="hover:text-blue-300">
                Login
              </NavLink>

              <NavLink to="/register" className="hover:text-blue-300">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
