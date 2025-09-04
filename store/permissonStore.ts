import { create } from "zustand";
import { permissionService } from "@/services/permissionService";
import { Permission } from "@prisma/client";

interface PermissionState {
    permissions: Permission[];
    loading: boolean;
    fetchPermissions: () => Promise<void>;
    addPermission: (data: Partial<Permission>) => Promise<void>;
    updatePermission: (id: number, data: Partial<Permission>) => Promise<void>;
    deletePermission: (id: number) => Promise<void>;
}

export const usePermissionStore = create<PermissionState>((set) => ({
    permissions: [],
    loading: false,

    fetchPermissions: async () => {
        set({ loading: true });
        const data = await permissionService.getAll();
        set({ permissions: data, loading: false });
    },

    addPermission: async (data) => {
        const newPermission = await permissionService.create(data);
        set((state) => ({ permissions: [...state.permissions, newPermission] }));
    },

    updatePermission: async (id, data) => {
        const updated = await permissionService.update(id, data);
        set((state) => ({
            permissions: state.permissions.map((p) => (p.id === id ? updated : p)),
        }));
    },

    deletePermission: async (id) => {
        await permissionService.remove(id);
        set((state) => ({
            permissions: state.permissions.filter((p) => p.id !== id),
        }));
    },
}));
