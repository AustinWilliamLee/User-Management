"use client";

import React, { useEffect, useState, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";
import { Report } from "@prisma/client";
import { useReportStore } from "@/store/reportStore";
import { Can } from "@/components/auth/Can";

export default function ReportPage() {
  const toast = useRef<Toast>(null);
  const { reports, fetchReports, addReport, updateReport, deleteReport, loading } = useReportStore();

  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Report | null>(null);
  const [form, setForm] = useState<Partial<Report>>({ title: "", report: "" });

  useEffect(() => {
    fetchReports();
  }, []);

  const openCreate = () => {
    setForm({ title: "", report: "" });
    setEditing(null);
    setVisible(true);
  };

  const openEdit = (row: Report) => {
    setForm({ ...row });
    setEditing(row);
    setVisible(true);
  };

  const handleSave = async () => {
    if (!form.title?.trim() || !form.report?.trim()) {
      toast.current?.show({
        severity: "warn",
        summary: "Validation",
        detail: "Title and Report are required",
      });
      return;
    }

    const res = editing
      ? await updateReport(editing.id, form)
      : await addReport(form);

    toast.current?.show({
      severity: res.success ? "success" : "error",
      summary: res.success ? (editing ? "Updated" : "Created") : "Error",
      detail: res.message,
    });

    if (res.success) setVisible(false);
  };

  const handleDelete = async (id: number) => {

      const res = await deleteReport(id);
      toast.current?.show({
        severity: res.success ? "success" : "error",
        summary: res.success ? "Deleted" : "Error",
        detail: res.message,
      });
    
  };

  return (
    <div className="p-4">
      <Toast ref={toast} />
      <h2 className="text-xl mb-3">Reports</h2>

      {/* CREATE REPORT */}
      <Can permission="REPORT_CREATE">
        <Button label="Create Report" icon="pi pi-plus" onClick={openCreate} />
      </Can>

      {/* REPORT TABLE */}
      <DataTable value={reports} paginator rows={5} loading={loading} className="mt-3">
        <Column field="id" header="ID" />
        <Column field="title" header="Title" />
        <Column field="report" header="Report" />
        <Column
          header="Actions"
          body={(row: Report) => (
            <div className="flex gap-2">
              <Can permission="REPORT_UPDATE">
                <Button
                  label="Edit"
                  icon="pi pi-pencil"
                  className="p-button-text"
                  onClick={() => openEdit(row)}
                />
              </Can>
              <Can permission="REPORT_DELETE">
                <Button
                  label="Delete"
                  icon="pi pi-trash"
                  className="p-button-text p-button-danger"
                  onClick={() => handleDelete(row.id)}
                />
              </Can>
            </div>
          )}
        />
      </DataTable>

      {/* CREATE/EDIT DIALOG */}
      <Dialog
        header={editing ? "Edit Report" : "Create Report"}
        visible={visible}
        modal
        style={{ width: "70vw" }}
        onHide={() => setVisible(false)}
      >
        <div className="flex flex-col gap-3">
          <span className="p-float-label">
            <InputText
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <label>Title</label>
          </span>
          <span className="p-float-label mt-3">
            <InputTextarea
              value={form.report}
              onChange={(e) => setForm({ ...form, report: e.target.value })}
              rows={30}
              cols={70}
            />
            <label>Report</label>
          </span>

          <div className="flex justify-end gap-2 mt-3">
            <Button label="Cancel" className="p-button-text" onClick={() => setVisible(false)} />
            <Can permission={editing ? "REPORT_UPDATE" : "REPORT_CREATE"}>
              <Button label="Save" onClick={handleSave} />
            </Can>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
