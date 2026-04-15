import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSubscriptionValid } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';

const SubscriptionRoute = () => {
  const { user, loading } = useAuth();

  // Wait until auth is fully resolved — never redirect prematurely
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-gray-500">Vérification de votre abonnement...</p>
        </div>
      </div>
    );
  }

  // Auth resolved but no valid subscription → send to subscription page
  if (!isSubscriptionValid(user)) {
    return <Navigate to="/subscription" replace />;
  }

  // All good — render the protected page
  return <Outlet />;
};

export default SubscriptionRoute;
