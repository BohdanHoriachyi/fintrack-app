import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Notification from '../UI/Notification';
import useSocket from '../../hooks/useSocket';

export default function Layout() {
  const { user } = useAuth();

  // Initialize socket connection
  useSocket();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <div className="app-layout__sidebar">
        <Sidebar />
      </div>
      <main className="app-layout__main">
        <Navbar />
        <div className="app-layout__content">
          <Outlet />
        </div>
      </main>
      <Notification />
    </div>
  );
}
