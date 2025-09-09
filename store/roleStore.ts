import { create } from "zustand";
import { Role } from "@prisma/client";
import { roleService } from "@/services/roleService";

// Input type for create/update
interface RoleInput {
  name: string;
  permissionIds?: number[];
}

// Store state interface
interface RoleState {
  roles: Role[];
  loading: boolean;
  error: string | null;

  fetchRoles: () => Promise<{ success: boolean; message: string }>;
  addRole: (data: RoleInput) => Promise<{ success: boolean; message: string }>;
  updateRole: (id: number, data: RoleInput) => Promise<{ success: boolean; message: string }>;
  deleteRole: (id: number) => Promise<{ success: boolean; message: string }>;
}

export const useRoleStore = create<RoleState>((set, get) => ({
  roles: [],
  loading: false,
  error: null,

  // Fetch all roles
  fetchRoles: async () => {
    set({ loading: true, error: null });
    try {
      const res = await roleService.getAll();
      set({ roles: res.data ?? [], loading: false });
      return { success: res.success, message: res.message };
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to fetch roles" });
      return { success: false, message: error.message || "Failed to fetch roles" };
    }
  },

  // Add a new role
  addRole: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await roleService.create(data);
      if (res.success && res.data) {
  const newRole: Role = res.data; // explicitly type
  set((state) => ({
    roles: [...state.roles, newRole],
    loading: false,
  }));
} else {
  set({ loading: false });
}
      return { success: res.success, message: res.message };
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to add role" });
      return { success: false, message: error.message || "Failed to add role" };
    }
  },

  // Update an existing role
  updateRole: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const res = await roleService.update(id, data);
      if (res.success && res.data) {
        set((state) => ({
          roles: state.roles.map((role) => (role.id === Number(id) ? res.data! : role)),
          loading: false,
        }));
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to update role" });
      return { success: false, message: error.message || "Failed to update role" };
    }
  },

  
  

  // Delete a role
  deleteRole: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await roleService.remove(id);
      if (res.success) {
        set((state) => ({
          roles: state.roles.filter((role) => role.id !== Number(id)),
          loading: false,
        }));
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (error: any) {
      set({ loading: false, error: error.message || "Failed to delete role" });
      return { success: false, message: error.message || "Failed to delete role" };
    }
  },
}));
