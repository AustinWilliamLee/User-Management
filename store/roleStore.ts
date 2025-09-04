import { create } from "zustand";
import { roleService } from "@/services/roleService";
import { Role } from "@prisma/client";

interface RoleState {
    roles: Role[];
    loading: boolean;
    fetchRoles: () => Promise<void>;
    addRole: (data: Partial<Role> & { permissionIds?: number[] }) => Promise<void>;
    updateRole: (id: number, data: Partial<Role> & { permissionIds?: number[] }) => Promise<void>;
    deleteRole: (id: number) => Promise<void>;
}

export const useRoleStore = create<RoleState>((set) => ({
    roles: [],
    loading: false,

    fetchRoles: async () => {
        set({ loading: true });
        const data = await roleService.getAll();
        set({ roles: data, loading: false });
    },

    addRole: async (data) => {
        const newRole = await roleService.create(data);
        set((state) => ({ roles: [...state.roles, newRole] }));
    },

    updateRole: async (id, data) => {
        const updated = await roleService.update(id, data);
        set((state) => ({
            roles: state.roles.map((r) => (r.id === id ? updated : r)),
        }));
    },

    deleteRole: async (id) => {
        await roleService.remove(id);
        set((state) => ({ roles: state.roles.filter((r) => r.id !== id) }));
    },
}));
