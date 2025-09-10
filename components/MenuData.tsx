import React from 'react';
import {
  UserGroupIcon,
  ChartBarIcon,
  Square2StackIcon,
  KeyIcon,
  UsersIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline';

export interface MenuItem {
  name: string;
  link?: string;
  icon: React.ReactNode;
  permission: string;
  children?: MenuItem[];
}

export const menuData: MenuItem[] = [
  {
    name: 'Dashboard',
    link: '/dashboard',
    icon: <ChartBarIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
    permission: 'DASHBOARD_ACCESS'
  },
  {
    name: 'User Management',
    icon: <UserGroupIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
    permission: 'USER_MANAGEMENT_ACCESS',
    children: [
      {
        name: 'Users',
        link: '/users',
        icon: <UsersIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
        permission: 'DASHBOARD_ACCESS'
      },
      {
        name: 'Roles',
        link: '/roles',
        icon: <UserPlusIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
        permission: 'DASHBOARD_ACCESS'
      },
      {
        name: 'Permissions',
        link: '/permissions',
        icon: <KeyIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
        permission: 'DASHBOARD_ACCESS'
      },
       {
        name: 'Report',
        link: '/report',
        icon: <KeyIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1" />,
        permission: 'DASHBOARD_ACCESS'
      },
    ],
  }
];