import LoginForm from '@/components/auth/LoginForm';
export default function StudentLoginPage() {
  return <LoginForm portalTitle="Student Portal Login" portalRole="STUDENT" accentColor="#1E3A8A" redirectPath="/student/dashboard" />;
}