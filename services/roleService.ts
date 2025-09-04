import { Role } from "@prisma/client";

const BASE_URL = "/api/admin/roles";

export const roleService = {
    async getAll(): Promise<Role[]> {
        const res = await fetch(BASE_URL);
        return res.json();
    },

    async getById(id: number): Promise<Role> {
        const res = await fetch(`${BASE_URL}/${id}`);
        return res.json();
    },

    async create(data: Partial<Role> & { permissionIds?: number[] }) {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    async update(id: number, data: Partial<Role> & { permissionIds?: number[] }) {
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
