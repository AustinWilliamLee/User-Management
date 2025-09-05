import { apiClient } from "@/lib/apiClient";
import { Permission } from "@prisma/client";

const BASE_URL = "/api/admin/permissions";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export const permissionService = {
    async getAll() {
        return apiClient<ApiResponse<Permission[]>>(BASE_URL);
    },

    async getById(id: number) {
        return apiClient<ApiResponse<Permission>>(`${BASE_URL}/${id}`);
    },

    async create(data: Partial<Permission>) {
        return apiClient<ApiResponse<Permission>>(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: Partial<Permission>) {
        return apiClient<ApiResponse<Permission>>(`${BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
    },

    async remove(id: number) {
        console.log("service id", id);

        return apiClient<ApiResponse<null>>(`${BASE_URL}/${id}`, {
            method: "DELETE",
        });
    },
};
