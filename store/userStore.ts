import { create } from "zustand";
import { userService } from "@/services/userService";
import { Role, User } from "@prisma/client";

// userservice ts
interface UserState {
    user: {};
    users: User[];
    roles: Role[];
    loading: boolean;
    error: string | null;

    fetchUsers: () => Promise<{ success: boolean; message: string }>;
    fetchUserById: (id: number) => Promise<{ success: boolean; message: string }>;
    addUser: (data: Partial<User> & { roleIds?: number[] }) => Promise<{ success: boolean; message: string }>;
    updateUser: (id: number, data: Partial<User> & { roleIds?: number[] }) => Promise<{ success: boolean; message: string }>;
    deleteUser: (id: number) => Promise<{ success: boolean; message: string }>;
}

//store input
export const useUserStore = create<UserState>((set) => ({
    user: {},
    users: [],
    roles: [],

    loading: false,
    error: null,

    fetchUsers: async () => {
        set({ loading: true, error: null });

        try {
            const res = await userService.getAll();
            set({ users: res.data ?? [], loading: false });
            return { success: res.success, message: res.message };
        } catch (error: any) {
            set({ loading: false, error: error.message || "Failed to fetch users" });
            return { success: false, message: error.message || "Failed to fetch users" };
        }
    },

    fetchUserById: async (id) => {
        set({ loading: true, error: null });
        try {
            const res = await userService.getById(id);
            set({ user: res.data ?? [], loading: false });
            return { success: res.success, message: res.message };
        } catch (error: any) {
            set({ loading: false, error: error.message || "Failed to fetch user" });
            return { success: false, message: error.message || "Failed to fetch user" };
        }
    },

    addUser: async (data) => {
        set({ loading: true, error: null });
        try {
            const res = await userService.create(data);
            if (res.success && res.data) {
                set((state) => ({
                    users: [...state.users, res.data as User],
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: any) {
            set({ loading: false, error: error.message || "Failed to add user" });
            return { success: false, message: error.message || "Failed to add user" };
        }
    },

    updateUser: async (id, data) => {
        set({ loading: true, error: null });
        try {
            const res = await userService.update(id, data);
            if (res.success && res.data) {
                set((state) => ({
                    users: state.users.map((p) =>
                        p.id === id ? (res.data as User) : p
                    ),
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: any) {
            set({ loading: false, error: error.message || "Failed to update user" });
            return { success: false, message: error.message || "Failed to update user" };
        }
    },

    deleteUser: async (id) => {
        set({ loading: true, error: null });
        try {
            const res = await userService.remove(id);
            if (res.success) {
                set((state) => ({
                    users: state.users.filter((u) => u.id !== id),
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: any) {
            set({ loading: false, error: error.message || "Failed to delete user" });
            return { success: false, message: error.message || "Failed to delete user" };
        }
    },
}));
