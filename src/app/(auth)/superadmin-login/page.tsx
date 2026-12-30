import LoginForm from '@/components/auth/LoginForm';
export default function Admin4LoginPage() {
  return <LoginForm portalTitle="Super Admin Portal (Admin 4)" portalRole="ADMIN4" accentColor="#7C3AED" redirectPath="/admin4/dashboard" />;
}