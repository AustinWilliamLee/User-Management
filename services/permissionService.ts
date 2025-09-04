import { apiClient } from "@/lib/apiClient";
import { Permission } from "@prisma/client";

const BASE_URL = "/api/admin/permissions";

export const permissionService = {
    async getAll(): Promise<Permission[]> {
        return apiClient<Permission[]>(BASE_URL);
    },

    async getById(id: number): Promise<Permission> {
        return apiClient<Permission>(`${BASE_URL}/${id}`);
    },

    async create(data: Partial<Permission>) {
        return apiClient<Permission>(BASE_URL, {
            method: "POST",
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: Partial<Permission>) {
        return apiClient<Permission>(`${BASE_URL}/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },

    async remove(id: number) {
        return apiClient(`${BASE_URL}/${id}`, { method: "DELETE" });
    },
};
