import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SignUpForm from '../../_components/signup-form';

export const metadata: Metadata = {
  title: 'Đăng ký',
  description: 'Đăng ký tài khoản mới',
};

export default async function SignupPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token');

  if (token) {
    redirect('/');
  }

  return (
    <SignUpForm />
  );
}
