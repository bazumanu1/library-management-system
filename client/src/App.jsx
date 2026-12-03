import { Routes, Route, Navigate } from 'react-router-dom';

import { ReadingListProvider } from './context/ReadingListContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SpaceBookingPage from './pages/SpaceBookingPage';

export default function App() {
  return (
    <ReadingListProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/space-booking"
            element={<SpaceBookingPage />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ReadingListProvider>
  );
}
