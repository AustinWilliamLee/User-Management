import { Permission } from "@prisma/client";

const BASE_URL = "/api/admin/permissions";

export const permissionService = {
    async getAll(): Promise<Permission[]> {
        const res = await fetch(BASE_URL);
        return res.json();
    },

    async getById(id: number): Promise<Permission> {
        const res = await fetch(`${BASE_URL}/${id}`);
        return res.json();
    },

    async create(data: Partial<Permission>) {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    async update(id: number, data: Partial<Permission>) {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    async remove(id: number) {
        await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    },
};
