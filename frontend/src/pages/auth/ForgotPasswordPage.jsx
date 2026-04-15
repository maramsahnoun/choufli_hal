import AuthLayout from '../../layouts/AuthLayout';
import ForgotPasswordForm from '../../components/auth/ForgotPasswordForm';

const ForgotPasswordPage = () => (
  <AuthLayout
    title="Mot de passe oublie"
    subtitle="Recevez un code a 6 chiffres dans votre boite mail"
  >
    <ForgotPasswordForm />
  </AuthLayout>
);

export default ForgotPasswordPage;
