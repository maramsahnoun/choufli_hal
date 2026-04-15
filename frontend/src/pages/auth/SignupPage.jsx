import AuthLayout from '../../layouts/AuthLayout';
import SignupForm from '../../components/auth/SignupForm';

const SignupPage = () => (
  <AuthLayout
    title="Créer un compte"
    subtitle="Rejoignez ChoufliHal — la médecine intelligente"
  >
    <SignupForm />
  </AuthLayout>
);

export default SignupPage;
