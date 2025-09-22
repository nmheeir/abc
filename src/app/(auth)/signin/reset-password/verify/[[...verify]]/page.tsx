import ResetPasswordConfirmForm from "@/app/(auth)/_components/reset-password-confirm-form";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Enter your new password',
};

export default function ResetPasswordVerifyPage() {
  return (
    <div className="max-w-lg">
      <ResetPasswordConfirmForm />
    </div>
  );
}
