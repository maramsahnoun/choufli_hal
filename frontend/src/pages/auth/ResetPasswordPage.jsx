import AuthLayout from '../../layouts/AuthLayout';
import ResetPasswordForm from '../../components/auth/ResetPasswordForm';

const ResetPasswordPage = () => (
  <AuthLayout
    title="Reinitialiser le mot de passe"
    subtitle="Choisissez un nouveau mot de passe securise"
  >
    <ResetPasswordForm />
  </AuthLayout>
);

export default ResetPasswordPage;
