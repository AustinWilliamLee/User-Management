import { ReportService } from "@/services/reportService";
import { Report } from "@prisma/client";
import { create } from "zustand";

interface ReportState {
  reports: Report[];
  loading: boolean;
  error: string | null;

  fetchReports: () => Promise<{ success: boolean; message: string }>;
  addReport: (data: Partial<Report>) => Promise<{ success: boolean; message: string }>;
  updateReport: (
    id: number,
    data: Partial<Report>
  ) => Promise<{ success: boolean; message: string }>;
  deleteReport: (id: number) => Promise<{ success: boolean; message: string }>;
}

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  loading: false,
  error: null,

  // Fetch all reports
  fetchReports: async () => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.getAll();
      if (res.success && res.data) {
        set({ reports: res.data, loading: false });
        return { success: true, message: res.message };
      } else {
        set({ loading: false, error: res.message });
        return { success: false, message: res.message };
      }
    } catch (error: any) {
      set({ error: error.message || "Failed to fetch reports", loading: false });
      return { success: false, message: error.message || "Failed to fetch reports" };
    }
  },

  // Add a new report
  addReport: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.create(data);
      if (res.success && res.data) {
        set({ reports: [...get().reports, res.data], loading: false });
        return { success: true, message: res.message };
      } else {
        set({ loading: false, error: res.message });
        return { success: false, message: res.message };
      }
    } catch (error: any) {
      set({ error: error.message || "Failed to add report", loading: false });
      return { success: false, message: error.message || "Failed to add report" };
    }
  },

  // Update an existing report
  updateReport: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.update(id, data);
      if (res.success && res.data) {
        set({
          reports: get().reports.map((r) => (r.id === id ? res.data! : r)),
          loading: false,
        });
        return { success: true, message: res.message };
      } else {
        set({ loading: false, error: res.message });
        return { success: false, message: res.message };
      }
    } catch (error: any) {
      set({ error: error.message || "Failed to update report", loading: false });
      return { success: false, message: error.message || "Failed to update report" };
    }
  },

  // Delete a report
  deleteReport: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.remove(id);
      if (res.success) {
        set({
          reports: get().reports.filter((r) => r.id !== id),
          loading: false,
        });
        return { success: true, message: res.message };
      } else {
        set({ loading: false, error: res.message });
        return { success: false, message: res.message };
      }
    } catch (error: any) {
      set({ error: error.message || "Failed to delete report", loading: false });
      return { success: false, message: error.message || "Failed to delete report" };
    }
  },
}));
