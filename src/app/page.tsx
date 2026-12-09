import { LoginForm } from "@/components/auth/LoginForm";
import AuthLayout from "@/app/(auth)/layout";

export default function Home() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
