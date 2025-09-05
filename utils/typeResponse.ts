export interface ProfileResponse {
  userId: number;
  name: string;
  username: string;
  email: string;
  roles: string[];
  permissions: string[];
  successCode: string;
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

