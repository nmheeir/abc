import ResetPasswordConfirmForm from "@/app/(auth)/_components/reset-password-confirm-form";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đặt lại mật khẩu của bạn',
};

export default function ResetPasswordVerifyPage() {
  return (
    <div className="max-w-lg">
      <ResetPasswordConfirmForm />
    </div>
  );
}
