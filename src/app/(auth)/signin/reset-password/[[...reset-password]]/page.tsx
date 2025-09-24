import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ResetPasswordForm } from '../../../_components/reset-password-form';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Enter your email to reset your password',
};

export default function ResetPasswordPage() {
  return (
    <div className="max-w-lg">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Quên mật khẩu</CardTitle>
          <CardDescription>
            Nhập email của bạn và chúng tôi sẽ gửi mã xác thực
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
