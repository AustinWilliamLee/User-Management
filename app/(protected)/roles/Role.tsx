'use client';

import { useEffect, useState, useMemo } from "react";
import { Card } from "primereact/card";
import { DataTable, DataTableFilterMeta, DataTableFilterMetaData } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { SplitButton } from "primereact/splitbutton";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
import { FilterMatchMode, FilterOperator } from "primereact/api";
import { Checkbox } from "primereact/checkbox";
import { Skeleton } from "primereact/skeleton";
import { MenuItem } from "primereact/menuitem";
import { BreadCrumb } from "primereact/breadcrumb";

import { useRoleStore } from "@/store/roleStore";
import { usePermissionStore } from "@/store/permissonStore";
import { Role, Permission } from "@prisma/client";
import { privateRoutes } from "@/routes";
import { ToastSeverity, useToast } from "@/context/ToastContext";
import Response from "@/utils/constants/response";
import { object } from "zod";

interface RoleWithPermissions extends Role {
  permissions?: { permission: Permission }[];
  permissionIds?: number[];
}

const RolePage = () => {
  const { show } = useToast();
  const { roles, loading, fetchRoles, addRole, updateRole, deleteRole } = useRoleStore();
  const { permissions, fetchPermissions, loading: permLoading } = usePermissionStore();

  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(5);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
  });
  const [dialogVisible, setDialogVisible] = useState(false);
  const [viewDialogVisible, setViewDialogVisible] = useState(false);
  const openView = (role: RoleWithPermissions) => {
    setCurrentRole({
      id: role.id,
      name: role.name,
      permissionIds: role.permissions?.map((p => p.permission.id)) || [],
    });
    setViewDialogVisible(true);
  }
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [currentRole, setCurrentRole] = useState<Partial<Role & { permissionIds?: number[] }>>({});
  
  const breadcrumbItems: MenuItem[] = [{ label: privateRoutes.roles.name }];
  const home: MenuItem = { icon: "pi pi-home", url: "/roles" };
  
  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, [fetchRoles, fetchPermissions]);
  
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
      name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
    });
    setGlobalFilterValue("");
    setSelectedRoles([]);
  };
  
  const openNew = () => {
    setCurrentRole({ name: "", permissionIds: [] });
    setDialogMode("create");
    setDialogVisible(true);
  };
  
  const openEdit = (role: RoleWithPermissions) => {
    setCurrentRole({
      id: role.id,
      name: role.name,
      permissionIds: role.permissions?.map((p) => p.permission.id) || [],
    });
    setDialogMode("edit");
    setDialogVisible(true);
  };

  const saveRole = async () => {
    if (!currentRole.name) return;
    try {
      if (dialogMode === "create") {
        const res = await addRole({ name: currentRole.name, permissionIds: currentRole.permissionIds });
        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      } else if (dialogMode === "edit" && currentRole.id) {
        const res = await updateRole(currentRole.id, { name: currentRole.name, permissionIds: currentRole.permissionIds });
        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      }
      setDialogVisible(false);
      setCurrentRole({});
      fetchRoles();
    } catch (error) {
      show("Operation failed", Response.Status.ERROR as ToastSeverity);
    }
  };
  
  const handleDelete = (id: number) => {
    confirmDialog({
      message: "Are you sure you want this role?",
      header: "Confirm",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        const res = await deleteRole(id);
        show(res.message, Response.Status.SUCCESS as ToastSeverity);
        setSelectedRoles((prev) => prev.filter((r) => r.id !== id));
        fetchRoles();
      },
    });
  };
  
  const handleDeleteSelected = () => {
    confirmDialog({
      message: `Are you sure you want to delete this ${selectedRoles.length} roles?`,
      header: "Confirm",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        await Promise.all(selectedRoles.map((r) => deleteRole(r.id)));
        setSelectedRoles([]);
        fetchRoles();
      },
    });
  };
  
  const permissionsBodyTemplate = (rowData: RoleWithPermissions) => {
    if (!rowData.permissions?.length) return <span className="text-gray-400">No permissions</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {rowData.permissions.map((p) => (
          <span key={p.permission.id} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs">
            {p.permission.name}
          </span>
        ))}
      </div>
    );
  };

  const actionBodyTemplate = (rowData: RoleWithPermissions) => (
    <SplitButton
    label="Actions"
      size="small"
      model={[
        // { label: "View", icon: "pi pi-pencil", command: () =>  openView(rowData) },
        { label: "Edit", icon: "pi pi-pencil", command: () => openEdit(rowData) },
        { label: "Delete", icon: "pi pi-trash", command: () => handleDelete(rowData.id) },
      ]}
    />
  );

  const header = (
    <div className="flex justify-between items-center w-full">
      <div className="flex gap-2">
        <Button label="Create" icon="pi pi-plus" severity="success" onClick={openNew} size="small" />
        <Button label="Delete" icon="pi pi-trash" severity="danger" disabled={!selectedRoles.length} onClick={handleDeleteSelected} size="small" />
        <Button type="button" icon="pi pi-filter-slash" label="Clear" outlined onClick={clearFilter} size="small" />
      </div>
      <InputText type="search" value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Search roles..." className="w-56" />
    </div>
  );

  const renderSkeleton = () => (
    <div className="card mt-4">
      <table className="w-full">
        <thead>
          <tr>
            {["#", "Role ID", "Role Name", "Permissions", "Actions"].map((header) => (
              <th key={header} className="p-3 text-left"><Skeleton width="80px" /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rows)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {[...Array(5)].map((_, colIndex) => (
                <td key={colIndex} className="p-3"><Skeleton width="100%" height="1.5rem" /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const groupedPermissions = useMemo(() => {
    const grouped: Record<string, Permission[]> = {};
    permissions.forEach((perm) => {
      const [prefix] = perm.name.split("_");
      const groupName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      if (!grouped[groupName]) grouped[groupName] = [];
      grouped[groupName].push(perm);
    });
    return grouped;
  }, [permissions]);

  return (
    <>
      <BreadCrumb model={breadcrumbItems} home={home} className="sticky top-9 z-99 bg-white shadow-sm px-2 py-2"/>
      <ConfirmDialog />
      <Card className="card my-3">
        {loading ? renderSkeleton() : (
          <DataTable
            value={roles}
            dataKey="id"
            className="text-sm"
            scrollable
            scrollHeight="70vh"
            paginator
            lazy
            rowClassName={() => "p-2"}
            selectionMode="checkbox"
            selection={selectedRoles}
            onSelectionChange={(e) => setSelectedRoles(e.value)}
            header={header}
            first={page * rows}
            rows={rows}
            rowsPerPageOptions={[5, 10, 20]}
            totalRecords={roles.length}
            onPage={onPageChange}
            stripedRows
            emptyMessage={<div className="text-center text-gray-500 py-2">No roles found...</div>}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} roles"
            filters={filters}
            globalFilterFields={["name"]}
            onFilter={(e) => setFilters(e.filters)}
            resizableColumns
            columnResizeMode="expand"
          >
            <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} frozen />
            <Column field="id" header="Role ID" sortable frozen />
            <Column field="name" header="Role Name" sortable filter showFilterMenu={false} filterPlaceholder="Search by name"/>
            <Column header="Permissions" body={(rowData: RoleWithPermissions) => (
              <Button
              label="View"
              icon="pi pi-eye"
              size="small"
              outlined
              onClick={() => openView(rowData)}
            />
          )}
          style={{ width: "7rem", textAlign: "center" }}
          />
            <Column header="" body={actionBodyTemplate} style={{ width: "8rem" }} />
          </DataTable>
        )}
      </Card>

      {/* Role Dialog with grouped permissions */}
      <Dialog
        header={dialogMode === "create" ? "Create Role" : "Edit Role"}
        visible={dialogVisible}
        style={{ width: "70rem", maxWidth: "95vw" }}
        breakpoints={{ '960px': '95vw', '640px': '100vw' }}
        modal
        className="p-fluid shadow-lg rounded-lg"
        onHide={() => setDialogVisible(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button label="Cancel" icon="pi pi-times" outlined onClick={() => setDialogVisible(false)} />
            <Button label="Save" icon="pi pi-check" onClick={saveRole} loading={loading} />
          </div>
        }
      >
        <div className="field">
          <label>Role Name</label>
          <InputText value={currentRole.name || ""} onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })} required />
        </div>

        <div className="field mt-3">
          <label className="font-medium text-lg">Permissions</label>
          {permLoading ? (
            <Skeleton width="100%" height="8rem" />
          ) : (
            <div className="space-y-4 mt-2">
              {Object.entries(groupedPermissions).map(([group, perms]) => {
                const allChecked = perms.every((p) => currentRole.permissionIds?.includes(p.id));
                const someChecked = !allChecked && perms.some((p) => currentRole.permissionIds?.includes(p.id));
                return (
                  <div key={group} className="border rounded-lg shadow-sm p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox
                        inputId={`group-${group}`}
                        checked={allChecked ? true : someChecked ? null : false}
                        onChange={(e) => {
                          const checked = e.checked ?? false;
                          let newPermissions = currentRole.permissionIds || [];
                          if (checked) newPermissions = Array.from(new Set([...newPermissions, ...perms.map((p) => p.id)]));
                          else newPermissions = newPermissions.filter((id) => !perms.map((p) => p.id).includes(id));
                          setCurrentRole({ ...currentRole, permissionIds: newPermissions });
                        }}
                      />
                      <label htmlFor={`group-${group}`} className="cursor-pointer font-semibold text-gray-700">
                        {group} Permissions
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {perms.map((p) => (
                        <div key={p.id} className="flex items-center gap-2 border p-2 rounded-md shadow-sm">
                          <Checkbox
                            inputId={`perm-${p.id}`}
                            checked={currentRole.permissionIds?.includes(p.id) || false}
                            onChange={(e) => {
                              const checked = e.checked ?? false;
                              let newPermissions = currentRole.permissionIds || [];
                              if (checked) newPermissions.push(p.id);
                              else newPermissions = newPermissions.filter((id) => id !== p.id);
                              setCurrentRole({ ...currentRole, permissionIds: newPermissions });
                            }}
                          />
                          <label htmlFor={`perm-${p.id}`} className="cursor-pointer">
                            {p.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Dialog>
      {/* View Role Dialog */}
<Dialog
  header="View Role Permissions"
  visible={viewDialogVisible}
  style={{ width: "50rem" }}
  modal
  className="p-fluid shadow-lg rounded-lg"
  onHide={() => setViewDialogVisible(false)}
  footer={
    <div className="flex justify-end">
      <Button label="Close" icon="pi pi-times" outlined onClick={() => setViewDialogVisible(false)} />
    </div>
  }
>
  <div className="field">
    {/* <label className="font-semibold">Role Name:</label>
    <div className="p-2 border rounded bg-gray-100">{currentRole.name}</div> */}

    <div className="field mt-3">
      <label className="font-semibold">Permissions:</label>
      <div className="space-y-4 mt-2">
        {currentRole.permissionIds && currentRole.permissionIds.length > 0 ? (
        Object.entries(groupedPermissions).map(([group, perms]) => {
          const hasPermissions = perms.some((p) => currentRole.permissionIds?.includes(p.id));
          if (!hasPermissions) return null;

          return (
            <div key={group} className="border rounded-lg shadow-sm p-3">
              <div className="font-bold text-gray-700 mb-2">{group} Permissions</div>
              <div className="flex flex-wrap gap-2">
                {perms
                  .filter((p) => currentRole.permissionIds?.includes(p.id))
                  .map((p) => (
                    <span key={p.id} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm">
                      {p.name}
                    </span>
                  ))}
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-gray-400 italic">No Permissions</div>
      )}
      </div>
    </div>
  </div>
</Dialog>

    </>
  );
};

export default RolePage;
