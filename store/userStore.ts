import { create } from "zustand";
import { userService } from "@/services/userService";
import { User } from "@prisma/client";

interface UserState {
    user: User;
    users: User[];
    loading: boolean;
    fetchUsers: () => Promise<void>;
    fetchUserById: (id: number) => Promise<User | null>;
    addUser: (data: Partial<User> & { roleIds?: number[] }) => Promise<void>;
    updateUser: (id: number, data: Partial<User> & { roleIds?: number[] }) => Promise<void>;
    deleteUser: (id: number) => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
    user: {} as User,
    users: [],
    loading: false,

    fetchUsers: async () => {
        set({ loading: true });

        try {
            const data = await userService.getAll();
            set({ users: data || [], loading: false });
        } catch (err: any) {
            set({ loading: false });
            // if (err.status === 403) {
            //     // Option 1: redirect to a 403 page
            //     window.location.href = "/403";
            // } else {
            console.error(err.message || err);
            // }
        } finally {
            set({ loading: false });
        }
    },

    fetchUserById: async (id) => {
        set({ loading: true });
        const user = await userService.getById(id);
        set({ loading: false });
        return user;
    },

    addUser: async (data) => {
        const newUser = await userService.create(data);
        set((state) => ({ users: [...state.users, newUser] }));
    },

    updateUser: async (id, data) => {
        const updated = await userService.update(id, data);
        set((state) => ({
            users: state.users.map((u) => (u.id === id ? updated : u)),
        }));
    },

    deleteUser: async (id) => {
        await userService.remove(id);
        set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
    },
}));
