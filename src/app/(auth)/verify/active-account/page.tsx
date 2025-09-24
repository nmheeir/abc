import type { Metadata } from 'next';
import { VerifyActiveAccountClient } from "./_components/verify-active-account-client";

export const metadata: Metadata = {
  title: 'Xác thực tài khoản',
  description: 'Xác thực tài khoản của bạn',
};

export const dynamic = 'force-dynamic';

export default function VerifyActiveAccountPage() {
  return (
    <VerifyActiveAccountClient />
  );
}
