export const privateRoutes = {
  profile: { name: 'Profile', path: '/profile' },
  dashboard: { name: 'Dashboard', path: '/dashboard' },
  users: { name: 'Users', path: '/users' },
  roles: { name: 'Roles', path: '/roles' },
  permissions: { name: 'Permissions', path: '/permissions' },
};

export const publicRoutes = {
  login: { name: 'Login', path: '/auth/login' },
};

export const authRoutes = {
  login: { name: 'Login', path: '/auth/login' },
};

export const apiAuthPrefix = "/api/auth";

export const DEFAULT_LOGIN_REDIRECT = "/dashboard";

export const protectedRoutes: Record<string, string[]> = {
  // "/dashboard": ["user:read"],
  // "/users": ["user:read"],
  // "/permissions": ["user:read"],
};