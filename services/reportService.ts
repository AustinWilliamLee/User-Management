import { apiClient } from "@/lib/apiClient";
import { Report } from "@prisma/client";

const BASE_URL = "/api/report";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export const ReportService = {
    async getAll() {
        return apiClient<ApiResponse<Report[]>>(BASE_URL);
    },

    async getById(id: number) {
        return apiClient<ApiResponse<Report>>(`${BASE_URL}/${id}`);
    },

    async create(data: Partial<Report>) {
        return apiClient<ApiResponse<Report>>(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: Partial<Report>) {
        return apiClient<ApiResponse<Report>>(`${BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
    },

    async remove(id: number) {
        console.log("service id", id);

        return apiClient<ApiResponse<null>>(`${BASE_URL}/${id}`, {
            method: "DELETE",
        });
    },
};
