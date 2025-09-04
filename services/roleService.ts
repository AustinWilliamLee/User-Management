import { apiClient } from "@/lib/apiClient";
import { Role } from "@prisma/client";

const BASE_URL = "/api/admin/roles";

export const roleService = {
    async getAll(): Promise<Role[]> {
        return apiClient<Role[]>(BASE_URL);
    },

    async getById(id: number): Promise<Role> {
        return apiClient<Role>(`${BASE_URL}/${id}`);
    },

    async create(data: Partial<Role> & { permissionIds?: number[] }) {
        return apiClient<Role>(BASE_URL, {
            method: "POST",
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: Partial<Role> & { permissionIds?: number[] }) {
        return apiClient<Role>(`${BASE_URL}/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },

    async remove(id: number) {
        return apiClient(`${BASE_URL}/${id}`, { method: "DELETE" });
    },
};
