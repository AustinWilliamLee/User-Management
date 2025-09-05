export interface ProfileResponse {
  userId: number;
  name: string;
  username: string;
  email: string;
  roles: string[];
  permissions: string[];
  successCode: string;
}

export interface UserResponse {
  id?: number;
  name: string;
  username: string;
  email: string;
  enabled: boolean;
  password: string;
  created_at: string;
  updated_at: string;
}

export interface UserListData {
  data: UserResponse[];
  totalPages: number;
  totalElements: number;
  currentPage: number;
  size: number;
}

export interface UserApiResponse {
  success: boolean;
  data: UserListData;
  message: string;
}

// assignPermissionSchema related interfaces
export interface UserRolesRequest {
  userId?: number;
  roleId?: number;
}

// Role related interfaces
export interface RoleResponse {
  id?: number;
  name: string;
  displayName: string;
  created_at: string;
  updated_at: string;
}

export interface RoleListData {
  data: RoleResponse[];
  totalPages: number;
  totalElements: number;
  currentPage: number;
  size: number;
}

export interface RoleApiResponse {
  success: boolean;
  data: RoleListData;
  message: string;
}

// assignRoleSchema related interfaces
export interface UserRoleResponse {
  id?: number;
  name: string;
  displayName: string;
  role: RoleResponse;
}

// Permission related interfaces
export interface PermissionResponse {
  id?: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionListData {
  data: PermissionResponse[];
  totalPages: number;
  totalElements: number;
  currentPage: number;
  size: number;
}

export interface PermissionApiResponse {
  success: boolean;
  message: string;
  data: PermissionListData;
}

// assignPermissionSchema related interfaces
export interface RolePermissionsResponse {
  id?: number;
  name: string;
  displayName: string;
  permissions: PermissionResponse[];
}

export interface ColumnMeta {
  field: string;
  header: string;
  sortable?: boolean;
}


export interface ErrorResponse {
  status?: number | string;
  data?: {
    message?: string;
    error?: {
      code?: string;
      details?: string;
    };
  };
  message?: string;
}

export interface CardMappingAccResponse {
  id: number;
  cardCode: string;
  panNumber: string;
  isPrimary: boolean;
  status: string;
  linkedAt: string;
  createdAt: string;
  updatedAt: string;
}
