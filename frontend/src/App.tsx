import { useEffect, useState } from 'react';
import { setUnauthorizedHandler, tokenStorage } from './lib/api';
import { LoginPage } from './pages/LoginPage';
import { TasksPage } from './pages/TasksPage';
import type { AuthUser } from './types/task';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() =>
    tokenStorage.get() ? tokenStorage.getUser() : null,
  );

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  return user ? <TasksPage user={user} onLogout={logout} /> : <LoginPage onLoggedIn={setUser} />;
}
