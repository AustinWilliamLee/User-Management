import { User } from "@prisma/client";
import { apiClient } from "@/lib/apiClient";

const BASE_URL = "/api/admin/users";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export const userService = {
  // Get all roles
  async getAll() {
    return apiClient<ApiResponse<User[]>>(BASE_URL);
  },

  //Get a single role by ID
  async getById(id: number) {
    return apiClient<ApiResponse<User>>(`${BASE_URL}/${id}`);
  },

  async create(data: Partial<User> & { roleIds?: number[] }) {
    return apiClient<ApiResponse<User>>(BASE_URL, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  //
  async update(id: number, data: Partial<User> & { roleIds?: number[] }) {
    return apiClient<ApiResponse<User>>(`${BASE_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async remove(id: number) : Promise<ApiResponse<null>>{
    return apiClient<ApiResponse<null>>(`${BASE_URL}/${id}`, { 
      method: "DELETE" 
    });
  },
};
