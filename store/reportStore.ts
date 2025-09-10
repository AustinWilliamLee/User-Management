import { create } from "zustand";
import { Report } from "@prisma/client";
import { ReportService } from "@/services/reportService";

interface ReportState {
  reports: Report[];
  loading: boolean;
  error: string | null;

  fetchReports: () => Promise<{ success: boolean; message: string }>;
  addReport: (data: Partial<Report>) => Promise<{ success: boolean; message: string }>;
  updateReport: (id: number, data: Partial<Report>) => Promise<{ success: boolean; message: string }>;
  deleteReport: (id: number) => Promise<{ success: boolean; message: string }>;
}

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  loading: false,
  error: null,

  fetchReports: async () => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.getAll();
      if (res.success && res.data) {
        set({ reports: res.data, loading: false });
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return { success: false, message: err.message };
    }
  },

  addReport: async (data: Partial<Report>) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.create(data);
      if (res.success && res.data) {
        set({ reports: [res.data, ...get().reports], loading: false });
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return { success: false, message: err.message };
    }
  },

  updateReport: async (id: number, data: Partial<Report>) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.update(id, data);
      if (res.success && res.data) {
        set({
          reports: get().reports.map((r) => (r.id === id ? res.data! : r)),
          loading: false,
        });
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return { success: false, message: err.message };
    }
  },

  deleteReport: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const res = await ReportService.remove(id);
      if (res.success) {
        set({ reports: get().reports.filter((r) => r.id !== id), loading: false });
      } else {
        set({ loading: false });
      }
      return { success: res.success, message: res.message };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return { success: false, message: err.message };
    }
  },
}));
