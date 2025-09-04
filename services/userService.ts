import { User } from "@prisma/client";
import { apiClient } from "@/lib/apiClient";

const BASE_URL = "/api/admin/users";

export const userService = {
    async getAll(): Promise<User[]> {
        return apiClient<User[]>(BASE_URL);
    },

    async getById(id: number): Promise<User> {
        return apiClient<User>(`${BASE_URL}/${id}`);
    },

    async create(data: Partial<User> & { roleIds?: number[] }) {
        return apiClient<User>(BASE_URL, {
            method: "POST",
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: Partial<User> & { roleIds?: number[] }) {
        return apiClient<User>(`${BASE_URL}/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },

    async remove(id: number) {
        return apiClient(`${BASE_URL}/${id}`, { method: "DELETE" });
    },
};
