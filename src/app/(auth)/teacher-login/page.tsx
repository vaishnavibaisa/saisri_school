import LoginForm from '@/components/auth/LoginForm';
export default function TeacherLoginPage() {
  return <LoginForm portalTitle="Teacher Portal Login" portalRole="TEACHER" accentColor="#D97706" redirectPath="/teacher/dashboard" />;
}