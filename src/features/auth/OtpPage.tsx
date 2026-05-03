import { AuthLayout } from '@/components/layout/AuthLayout';
import { OtpForm } from './components/OtpForm';

export default function OtpPage() {
  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit code we sent to your inbox."
    >
      <OtpForm />
    </AuthLayout>
  );
}
