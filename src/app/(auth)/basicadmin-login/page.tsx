import LoginForm from '@/components/auth/LoginForm';
export default function Admin1LoginPage() {
  return <LoginForm portalTitle="Basic Admin Portal (Admin 1)" portalRole="ADMIN1" accentColor="#475569" redirectPath="/admin1/dashboard" />;
}