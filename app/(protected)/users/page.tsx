"use client";
import { useEffect } from "react";
import { useUserStore } from "@/store/userStore";
import { Can } from "@/components/auth/Can";
import ForbiddenPage from "@/app/403/page";

export default function UserPage() {
  const { users, fetchUsers, addUser } = useUserStore();
 
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div>
      <h1>User Management</h1>
      <Can permission="user:create">
        <button
          onClick={() =>
            addUser({ email: "demo@test.com", password: "123456", roleIds: [1] })
          }
        >
          Add User
        </button>
      </Can>
      <Can permission="user:read">
        <ul>
          {(users || []).map((u) => (
            <li key={u.id}>{u.email}</li>
          ))}
        </ul>
      </Can>
    </div>
  );
}
