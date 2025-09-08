"use client";

import { Can } from "@/components/auth/Can";
import { ToastSeverity, useToast } from "@/context/ToastContext";
import { privateRoutes } from "@/routes";
import { useAuthStore } from "@/store/useAuthStore";
import { useUserStore } from "@/store/userStore";
import { formatCustomDateTime, parseError } from "@/utils/helper";
import { ColumnMeta } from "@/utils/typeResponse";
import Response from "@/utils/constants/response";

import { User } from "@prisma/client";
import { ariaLabel, FilterMatchMode, FilterOperator } from "primereact/api";
import { BreadCrumb } from "primereact/breadcrumb";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Column } from "primereact/column";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import {
  DataTable,
  DataTableFilterMeta,
  DataTableFilterMetaData,
} from "primereact/datatable";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
import { MenuItem } from "primereact/menuitem";
import { Skeleton } from "primereact/skeleton";
import { SplitButton } from "primereact/splitbutton";
import { useCallback, useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserSchema, userSchema } from "@/schemas/userSchema";
import { Controller, FormProvider, useForm } from "react-hook-form";
import GlobalDialog from "@/components/globals/GlobalDiaglog";
import ErrorMessage from "@/components/ErrorMessage";
import { Password } from "primereact/password";
import { Dropdown } from "primereact/dropdown";

// header
const COLUMNS: ColumnMeta[] = [
  { field: "no", header: "#" },
  { field: "name", header: " Name" },
  { field: "email", header: " Email" },
  { field: "status", header: " Stutus" },
  { field: "role", header: "Role" },
  { field: "createdAt", header: "Created At" },
  { field: "updatedAt", header: "Updated At" },
  { field: "actions", header: " " },
];

const defaultFilters: DataTableFilterMeta = {
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  name: {
    operator: FilterOperator.AND,
    constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
  },
};

const breadcrumbItems: MenuItem[] = [{ label: privateRoutes.permissions.name }];
const home: MenuItem = { icon: "pi pi-home", url: "/" };

const Users = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>(defaultFilters);
  const [globalFilterValue, setGlobalFilterValue] = useState<string>("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);

  const [dialogVisible, setDialogVisible] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { show } = useToast();
  const { hasPermission } = useAuthStore();

  const {
    users,
    loading,
    fetchUsers,
    fetchUserById,
    addUser,
    updateUser,
    deleteUser,
  } = useUserStore();

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        // Example: API call to backend that returns [{ id: 1, name: "Admin" }, ...]
        const res = await fetch("/api/roles");
        const data = await res.json();

        // Transform into { label, value } format for Dropdown
        setRoles(
          data.map((role: any) => ({
            label: role.name,
            value: role.id, // or role.name depending on what you need
          }))
        );
      } catch (error) {
        console.error("Error fetching roles:", error);
      }
    };

    fetchRoles();
  }, []);

  const [page, setPage] = useState(0); // zero-based
  const [rows, setRows] = useState(5);

  // one delete
  const onDelete = useCallback(
    (user: User) => {
      confirmDialog({
        message: `Are you sure you want to delete "${user.name}"?`,
        header: "Confirm Delete",
        icon: "pi pi-exclamation-triangle",
        accept: async () => {
          try {
            const res = await deleteUser(Number(user.id));
            show(res.message, Response.Status.SUCCESS as ToastSeverity);
            await fetchUsers();
          } catch (error: unknown) {
            const { errorMsg } = parseError(error);
            show(errorMsg, Response.Status.ERROR as ToastSeverity);
          }
        },
      });
    },
    [deleteUser, show, fetchUsers]
  );

  //bulk delete
  const onDeleteSelected = () => {
    if (!selectedUsers.length) return;

    confirmDialog({
      message: `Are you sure you want to delete ${selectedUsers.length} selected permissions?`,
      header: "Confirm Bulk Delete",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        try {
          await Promise.all(
            selectedUsers.map((permission) => deleteUser(Number(permission.id)))
          );
          await fetchUsers();
          show(
            Response.SELECTED_DELETE_SUCCESS,
            Response.Status.SUCCESS as ToastSeverity
          );
          setSelectedUsers([]);
        } catch (error) {
          const { errorMsg } = parseError(error);
          show(errorMsg, Response.Status.ERROR as ToastSeverity);
        }
      },
    });
  };

  // onedit
  const onEdit = (user: User) => {
    setEditingUser(user);
    setDialogVisible(true);
  };

  // clear filter
  const clearFilter = () => {
    setFilters(defaultFilters);
    setGlobalFilterValue("");
    setSelectedUsers([]);
  };

  // fomr data submit
  const onSubmit = async (data: UserSchema) => {
    try {
      if (editingUser) {
        // edit
        const res = await updateUser(Number(editingUser.id), data);

        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      } else {
        // create
        const res = await addUser(data);
        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      }
    } catch (error: unknown) {
      const { errorMsg } = parseError(error);
      show(
        errorMsg || `${editingUser ? "Update" : "Create"} Failed`,
        Response.Status.ERROR as ToastSeverity
      );
    } finally {
      form.reset({ name: "" });
      setDialogVisible(false);
      await fetchUsers();
    }
  };

  // skeleton
  const renderSkeleton = () => (
    <div className="card mt-4">
      <table className="w-full">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.field} className="p-3 text-left">
                <Skeleton width="80px" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rows)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {COLUMNS.map((col) => (
                <td key={col.field} className="p-3">
                  <Skeleton width="100%" height="1.5rem" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  //dynamic columns
  const dynamicColumns = useMemo(
    () =>
      COLUMNS.map((col) => {
        if (col.field === "no") {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(_, options) =>
                loading ? (
                  <Skeleton width="100%" height="1.5rem" />
                ) : (
                  (options.rowIndex ?? 0) + 1 + page * rows
                )
              }
            />
          );
        }
        if (col.field === "createdAt" || col.field === "updatedAt") {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(rowData: User) =>
                loading ? (
                  <Skeleton width="100%" height="1.5rem" />
                ) : col.field === "createdAt" ? (
                  formatCustomDateTime(new Date(rowData.createdAt))
                ) : (
                  formatCustomDateTime(new Date(rowData.updatedAt))
                )
              }
            />
          );
        }

        if (
          col.field === "actions" &&
          (hasPermission("USER_UPDATE") || hasPermission("USER_DELETE"))
        ) {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(rowData: User) =>
                loading ? (
                  <Skeleton width="80px" height="1.5rem" />
                ) : (
                  <SplitButton
                    label="Action"
                    model={[
                      ...(hasPermission("PERMISSION_UPDATE")
                        ? [
                            {
                              label: "Edit",
                              icon: "pi pi-pencil",
                              command: () => onEdit(rowData),
                            },
                          ]
                        : []),
                      ...(hasPermission("PERMISSION_DELETE")
                        ? [
                            {
                              label: "Delete",
                              icon: "pi pi-trash",
                              command: () => onDelete(rowData),
                            },
                          ]
                        : []),
                    ]}
                    size="small"
                    aria-controls="popup_menu_right"
                  />
                )
              }
            />
          );
        }
        return (
          <Column
            key={col.field}
            header={col.header}
            field={col.field}
            sortable
            body={(rowData) =>
              loading ? (
                <Skeleton width="100%" height="1.5rem" />
              ) : (
                rowData[col.field]
              )
            }
          />
        );
      }),
    [loading, onDelete, page, rows]
  );

  // form setup
  const form = useForm<UserSchema>({
    resolver: zodResolver(userSchema),
    mode: "all",
    reValidateMode: "onBlur",
    defaultValues: { name: "" },
  });

  // createdata
  const createAction = () => {
    setEditingUser(null);
    form.reset({ name: "" });
    setDialogVisible(true);
  };

  // form input data
  const handleCloseDialog = () => {
    setDialogVisible(false);
    form.reset({ name: "", email: "", password: "" });
    setEditingUser(null);
  };

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const _filters = { ...filters };
    (_filters["global"] as DataTableFilterMetaData).value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  // table header template
  const header = () => (
    <div className="flex justify-between items-center w-full">
      <div className="flex items-center gap-2">
        {/* permssion create button */}
        <Can permission="PERMISSION_CREATE">
          <Button
            label="New"
            icon="pi pi-plus"
            severity="success"
            onClick={createAction}
            size="small"
          />
        </Can>

        {/* delete button */}
        <Can permission="PERMISSION_DELETE">
          <Button
            label="Delete"
            icon="pi pi-trash"
            severity="danger"
            disabled={!selectedUsers.length}
            onClick={onDeleteSelected}
            size="small"
          />
        </Can>

        {/* premission clear all button */}
        <Button
          type="button"
          icon="pi pi-filter-slash"
          label="Clear"
          outlined
          onClick={clearFilter}
          size="small"
        />
      </div>

      {/* search data */}
      <IconField iconPosition="left" className="!w-auto">
        <InputIcon className="pi pi-search" />
        <InputText
          type="search"
          value={globalFilterValue}
          onChange={onGlobalFilterChange}
          placeholder="Keyword Search"
        />
      </IconField>
    </div>
  );

  // pagination handler
  const onPageChange = ({ first, rows }: { first: number; rows: number }) => {
    setPage(Math.floor(first / rows));
    setRows(rows);
  };

  return (
    <div>
      <BreadCrumb model={breadcrumbItems} home={home} />
      <ConfirmDialog />
      <Card>
        {loading ? (
          renderSkeleton()
        ) : (
          <DataTable
            value={users}
            dataKey="id"
            selectionMode="checkbox"
            selection={selectedUsers}
            onSelectionChange={(e) => setSelectedUsers(e.value)}
            header={header}
            paginator
            first={page * rows}
            rows={rows}
            rowsPerPageOptions={[5, 10, 20]}
            totalRecords={users.length}
            onPage={onPageChange}
            stripedRows
            // filterDisplay="row"
            emptyMessage={
              <div className="text-center text-gray-500 py-2 font-medium">
                No data found...
              </div>
            }
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} permissions"
            filters={filters}
            globalFilterFields={["name"]}
            onFilter={(e) => setFilters(e.filters)}
            tableStyle={{ minWidth: "50rem" }}
          >
            <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
            {dynamicColumns}
          </DataTable>
        )}
      </Card>

      {/* user form */}
      {/* premission form */}

      <GlobalDialog
        visible={dialogVisible}
        onClose={handleCloseDialog}
        title={editingUser ? "Edit User" : "Create User"}
      >
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label>{Response.NAME}</label>
                  <InputText
                    {...field}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ""}
                    placeholder={`Enter your ${Response.NAME}`}
                    className={
                      form.formState.errors.name ? "p-invalid w-full" : "w-full"
                    }
                  />
                  <ErrorMessage name="name" />
                </div>
              )}
            />

            {/* Email */}
            <Controller
              name="email"
              control={form.control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label>{Response.EMAIL}</label>
                  <InputText
                    {...field}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ""}
                    placeholder={`Enter your ${Response.EMAIL}`}
                    className={
                      form.formState.errors.email
                        ? "p-invalid w-full"
                        : "w-full"
                    }
                  />
                  <ErrorMessage name="email" />
                </div>
              )}
            />

            {/* Password */}
            <Controller
              name="password"
              control={form.control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label>{Response.PASSWORD}</label>
                  <Password
                    {...field}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ""}
                    placeholder={`Enter your ${Response.PASSWORD}`}
                    toggleMask
                    feedback={false}
                    className={
                      form.formState.errors.password
                        ? "p-invalid w-full"
                        : "w-full"
                    }
                  />
                  <ErrorMessage name="password" />
                </div>
              )}
            />

     <Controller
  name="roleIds"
  control={form.control}
  render={({ field }) => (
    <div className="flex flex-col gap-2">
      <label>{Response.ROLE}</label>
      <Dropdown
        value={field.value || []}
        options={roles} 
        onChange={(e) => field.onChange(e.value)}
         placeholder={`Select ${Response.ROLE}`}
        optionLabel="label"
        optionValue="value"
        multiple // allow multiple roles
        className={form.formState.errors.roleIds ? "p-invalid w-full" : "w-full"}
      />
      <ErrorMessage name="roleIds" />
    </div>
  )}
/>

{/* Status (Select) */}
<Controller
  name="status"
  control={form.control}
  render={({ field }) => (
    <div className="flex flex-col gap-2">
      {/* <label>{Response.STATUS}</label> */}
      <Dropdown
        value={field.value || "ACTIVE"}
        options={[
          { label: "Active", value: "ACTIVE" },
          { label: "Inactive", value: "INACTIVE" },
        ]}
        onChange={(e) => field.onChange(e.value)}
        // placeholder={`Select ${Response.STATUS}`}
        className={form.formState.errors.status ? "p-invalid w-full" : "w-full"}
      />
      <ErrorMessage name="status" />
    </div>
  )}
/>

            {/* Submit Button */}
            <div className="w-full mt-5">
              <Button
                label={editingUser ? "Update" : "Create"}
                rounded
                loading={loading}
                disabled={!form.formState.isValid || loading}
                className="w-full"
                type="submit"
                size="small"
              />
            </div>
          </form>
        </FormProvider>
      </GlobalDialog>
    </div>
  );
};

export default Users;
