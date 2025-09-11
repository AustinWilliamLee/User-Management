"use client";

import { useEffect, useState } from "react";
import { Card } from "primereact/card";
import {
  DataTable,
  DataTableFilterMeta,
  DataTableFilterMetaData,
} from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { SplitButton } from "primereact/splitbutton";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { FilterMatchMode, FilterOperator } from "primereact/api";
import { InputSwitch } from "primereact/inputswitch";
import { useUserStore } from "@/store/userStore";
import { useRoleStore } from "@/store/roleStore";
import { User, Role } from "@prisma/client";
import Response from "@/utils/constants/response";
import { parseError } from "@/utils/helper";
import { ToastSeverity, useToast } from "@/context/ToastContext";
import { MenuItem } from "primereact/menuitem";
import { privateRoutes } from "@/routes";
import { BreadCrumb } from "primereact/breadcrumb";
import { Password } from "primereact/password";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

const UsersPage = () => {
  const { show } = useToast();
  const { users, loading, fetchUsers, addUser, updateUser, deleteUser } =
    useUserStore();
  const { roles, fetchRoles } = useRoleStore();

  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(5);

  const breadcrumbItems: MenuItem[] = [{ label: privateRoutes.users.name }];
      const home: MenuItem = { icon: 'pi pi-home', url: '/users' };

  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: {
      operator: FilterOperator.AND,
      constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
    },
    email: {
      operator: FilterOperator.AND,
      constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
    },
  });

  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [currentUser, setCurrentUser] = useState<
    Partial<User & { roleIds?: number[] }>
  >({});

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPageChange = ({ first, rows }: { first: number; rows: number }) => {
    setPage(Math.floor(first / rows));
    setRows(rows);
  };

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const _filters = { ...filters };
    (_filters["global"] as DataTableFilterMetaData).value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  const clearFilter = () => {
    setFilters({
      global: { value: null, matchMode: FilterMatchMode.CONTAINS },
      name: {
        operator: FilterOperator.AND,
        constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
      },
      email: {
        operator: FilterOperator.AND,
        constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
      },
    });
    setGlobalFilterValue("");
    setSelectedUsers([]);
  };

  const openNew = () => {
    setCurrentUser({
      username:"",
      name: "",
      email: "",
      password: "",
      roleIds: [],
      status: "ACTIVE",
    });
    setDialogMode("create");
    setDialogVisible(true);
  };

  const openEdit = async (user: any) => {
    setCurrentUser({
      username: user.username,
      name: user.name,
      email: user.email,
      password: user.password || "",
      roleIds: user.roles?.map((r: any) => r.role.id) || [],
      status: user.status,
    });
    setDialogMode("edit");
    setDialogVisible(true);
  };

  const saveUser = async () => {
    if (!currentUser.name || !currentUser.email) return;
    try {
      if (dialogMode === "create") {
        const res = await addUser(currentUser);
        show(res.message, Response.Status.SUCCESS as any);
      } else if (dialogMode === "edit" && currentUser.id) {
        const res = await updateUser(currentUser.id, currentUser);
        show(res.message, Response.Status.SUCCESS as any);
      }
      setDialogVisible(false);
      setCurrentUser({});
      fetchUsers();
    } catch (error: unknown) {
      const { errorMsg } = parseError(error);
      show(errorMsg || "Operation Failed", Response.Status.ERROR as any);
    }
  };

  const handleDelete = (id: number, name: string) => {
    confirmDialog({
      message: `Are you sure you want to delete ${name} selected name??`,
      header: "Confirm Delete",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        const res = await deleteUser(id);
         show(res.message, Response.Status.SUCCESS as ToastSeverity);
        setSelectedUsers((prev) => prev.filter((u) => u.id !== id));
        fetchUsers();
      },
    });
  };

  const handleDeleteSelected = () => {
    confirmDialog({
      message: `Are you sure you want to delete ${selectedUsers.length} selected user?`,
      header: "Confirm Delete",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        await Promise.all(selectedUsers.map((u) => deleteUser(u.id)));
        show(Response.SELECTED_DELETE_SUCCESS, Response.Status.SUCCESS as ToastSeverity);
        setSelectedUsers([]);
        fetchUsers();
      },
    });
  };

  const rolesBodyTemplate = (rowData: any) => {
    if (!rowData.roles?.length)
      return <span className="text-gray-400">No roles</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {rowData.roles.map((r: any) => (
          <span
            key={r.role.id}
            className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs"
          >
            {r.role.name}
          </span>
        ))}
      </div>
    );
  };

  const statusBodyTemplate = (rowData: any) => (
    <span
      className={`px-2 py-1 rounded-md text-xs font-medium ${
        rowData.status === "ACTIVE"
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {rowData.status}
    </span>
  );

  const actionBodyTemplate = (rowData: any) => (
    <SplitButton
      label="Actions"
      size="small"
      model={[
        {
          label: "Edit",
          icon: "pi pi-pencil",
          command: () => openEdit(rowData),
        },
        {
          label: "Delete",
          icon: "pi pi-trash",
          command: () => handleDelete(rowData.id, rowData.name),
        },
      ]}
    />
  );

  const header = (
    <div className="flex justify-between items-center w-full">
      <div className="flex items-center gap-2">
        <Button
          label="New"
          icon="pi pi-plus"
          severity="success"
          onClick={openNew}
          size="small"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          disabled={!selectedUsers.length}
          onClick={handleDeleteSelected}
          size="small"
        />
        <Button
          type="button"
          icon="pi pi-filter-slash"
          label="Clear"
          outlined
          onClick={clearFilter}
          size="small"
        />
      </div>
      <div className="p-input-icon-left">
        <IconField iconPosition="left" className="!w-auto">
          <InputIcon className="pi pi-search"/>
           <InputText
          type="search"
          value={globalFilterValue}
          onChange={onGlobalFilterChange}
          placeholder="Search users..."
          className="w-56 ml-4"
        />
        </IconField>
       
      </div>
    </div>
  );

  return (
    <>

    <BreadCrumb model={breadcrumbItems} home={home} />
     <ConfirmDialog />

    <Card className="card my-3">

      <Dialog
        header={dialogMode === "create" ? "Create User" : "Edit User"}
        visible={dialogVisible}
        style={{ width: "32rem" }}
        modal
        className="p-fluid shadow-lg rounded-lg"
        onHide={() => setDialogVisible(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              icon="pi pi-times"
              outlined
              onClick={() => setDialogVisible(false)}
            />
            <Button
              label="Save"
              icon="pi pi-check"
              onClick={saveUser}
              loading={loading}
            />
          </div>
        }
      >
        <div className="space-y-4">

            <div className="field">
            <label className="font-medium">UserID</label>
            <InputText
               value={currentUser.username || ""}
              onChange={(e) =>
                setCurrentUser({ ...currentUser, username: e.target.value })
              }
              required
              className="w-full"
            />
          </div> 
          <div className="field">
            <label className="font-medium">Name</label>
            <InputText
              value={currentUser.name || ""}
              onChange={(e) =>
                setCurrentUser({ ...currentUser, name: e.target.value })
              }
              required
              className="w-full"
            />
          </div>
          <div className="field">
            <label className="font-medium">Email</label>
            <InputText
              value={currentUser.email || ""}
              onChange={(e) =>
                setCurrentUser({ ...currentUser, email: e.target.value })
              }
              required
              className="w-full"
            />
          </div>
          <div className="field">
            <label className="font-medium">Password</label>
            <Password
              type="password"
              value={currentUser.password || ""}
              onChange={(e) =>
                setCurrentUser({ ...currentUser, password: e.target.value })
              }
              className="w-full"
              toggleMask
            />
          </div>
          <div className="field">
            <label className="font-medium">Roles</label>
            <MultiSelect
              value={currentUser.roleIds || []}
              options={roles}
              onChange={(e) =>
                setCurrentUser({ ...currentUser, roleIds: e.value })
              }
              optionLabel="name"
              optionValue="id"
              placeholder="Select Roles"
              display="chip"
              className="w-full"
            />
          </div>
          <div className="field flex items-center gap-3">
            <label className="font-medium">Status</label>
            <InputSwitch
              checked={currentUser.status === "ACTIVE"}
              onChange={(e) =>
                setCurrentUser({
                  ...currentUser,
                  status: e.value ? "ACTIVE" : "INACTIVE",
                })
              }
            />
            <span className="text-sm">
              {currentUser.status === "ACTIVE" ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </Dialog>

      <DataTable
        value={users}
        dataKey="id"
        loading={loading}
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
        emptyMessage={
          <div className="text-center text-gray-500 py-2 font-medium">
            No users found...
          </div>
        }
         paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"

       currentPageReportTemplate="Showing {first} to {last} of {totalRecords} permissions"
        tableStyle={{ minWidth: "60rem" }}
        filters={filters}
        globalFilterFields={["name", "email"]}
        onFilter={(e) => setFilters(e.filters)}
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column field="id" header="id" sortable />
        <Column field="username" header="UserID" sortable/>
        <Column field="name" header="Name" sortable />
        <Column field="email" header="Email" sortable />
        <Column header="Roles" body={rolesBodyTemplate} />
        <Column header="Status" body={statusBodyTemplate} />
        <Column header="Actions" body={actionBodyTemplate} />
      </DataTable>
    </Card>
    </>
  );
};

export default UsersPage;
