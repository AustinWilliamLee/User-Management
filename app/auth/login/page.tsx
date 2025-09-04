import { authRoutes } from '@/routes';
import type { Metadata } from 'next';
import LoginClient from './Login';

export function generateMetadata(): Metadata {
  return {
    title: `${authRoutes.login.name} - ${process.env.NEXT_PUBLIC_APP_NAME || 'Work Flow System'}`,
  };
}

export default function LoginPage() {
  return <LoginClient />;
}
