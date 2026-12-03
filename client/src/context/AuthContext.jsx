import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem('access_token');
    setUser(null);
  }, []);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const response = await api.post(endpoint, credentials);

    const { user: authenticatedUser, access_token } = response.data;

    sessionStorage.setItem('access_token', access_token);
    setUser(authenticatedUser);

    return authenticatedUser;
  }, []);

  const login = useCallback(
    (credentials) => authenticate('/auth/login', credentials),
    [authenticate],
  );

  const register = useCallback(
    (details) => authenticate('/auth/register', details),
    [authenticate],
  );

  useEffect(() => {
    const token = sessionStorage.getItem('access_token');

    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/profile', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => setUser(response.data))
      .catch(() => {
        sessionStorage.removeItem('access_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
