import type { Metadata } from 'next';
import Permision from './Permission';
import { privateRoutes } from '@/routes';

export function generateMetadata(): Metadata {
  return {
    title: `${privateRoutes.permissions.name} - ${process.env.NEXT_PUBLIC_APP_NAME || 'CHID CMS System'}`,
  };
}

export default function PermissionPage() {
  return <Permision />;
}
