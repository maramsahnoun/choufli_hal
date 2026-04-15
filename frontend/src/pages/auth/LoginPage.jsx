import AuthLayout from '../../layouts/AuthLayout';
import LoginForm from '../../components/auth/LoginForm';

const LoginPage = () => (
  <AuthLayout
    title="Bon retour !"
    subtitle="Connectez-vous à votre espace médical"
  >
    <LoginForm />
  </AuthLayout>
);

export default LoginPage;
