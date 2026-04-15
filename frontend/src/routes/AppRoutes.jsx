import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import SubscriptionRoute from './SubscriptionRoute';

import LoginPage from '../pages/auth/LoginPage';
import SignupPage from '../pages/auth/SignupPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

import SubscriptionPage from '../pages/SubscriptionPage';
import DashboardPage from '../pages/DashboardPage';
import HistoryPage from '../pages/HistoryPage';

import PsyPage from '../pages/psy/PsyPage';
import GeneralistePage from '../pages/generaliste/GeneralistePage';
import VetPage from '../pages/vet/VetPage';

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />

    <Route element={<ProtectedRoute />}>
      <Route path="/subscription" element={<SubscriptionPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/history" element={<HistoryPage />} />

      <Route element={<SubscriptionRoute />}>
        <Route path="/psy" element={<PsyPage />} />
        <Route path="/generaliste" element={<GeneralistePage />} />
        <Route path="/vet" element={<VetPage />} />
        <Route path="/vet/cat" element={<VetPage />} />
        <Route path="/vet/dog" element={<VetPage />} />
      </Route>
    </Route>

    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default AppRoutes;
