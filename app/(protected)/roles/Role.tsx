"use client";

import { useEffect, useState } from "react";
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

import { useRoleStore } from "@/store/roleStore";
import { usePermissionStore } from "@/store/permissonStore";
import { Role, Permission } from "@prisma/client";
import { MenuItem } from "primereact/menuitem";
import { privateRoutes } from "@/routes";
import { BreadCrumb } from "primereact/breadcrumb";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { ToastSeverity, useToast } from "@/context/ToastContext";
import Response from "@/utils/constants/response";

const RolePage = () => {
    const { show } = useToast();
  
  const { roles, loading, fetchRoles, addRole, updateRole, deleteRole } = useRoleStore();
  const { permissions, fetchPermissions } = usePermissionStore();

  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(5);


    const breadcrumbItems: MenuItem[] = [{ label: privateRoutes.permissions.name }];
    const home: MenuItem = { icon: 'pi pi-home', url: '/roles' };

  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: {
      operator: FilterOperator.AND,
      constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
    },
  });

  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [currentRole, setCurrentRole] = useState<Partial<Role & { permissionIds?: number[] }>>({});

  // fetch roles & permissions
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
      name: {
        operator: FilterOperator.AND,
        constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
      },
    });
    setGlobalFilterValue("");
    setSelectedRoles([]);
  };

  // open dialogs
  const openNew = () => {
    setCurrentRole({ name: "", permissionIds: [] });
    setDialogMode("create");
    setDialogVisible(true);
  };

  const openEdit = (role: any) => {
    setCurrentRole({
      id: role.id,
      name: role.name,
      permissionIds: role.permissions?.map((rp: any) => rp.permissionId) || [],
    });
    setDialogMode("edit");
    setDialogVisible(true);
    
  };

  // save
  const saveRole = async () => {
    if (!currentRole.name) return;

    if (dialogMode === "create") {
      const res = await addRole({
        name: currentRole.name,
        permissionIds: currentRole.permissionIds,
      });
      if (!res.success) return;
      show(res.message, Response.Status.SUCCESS as ToastSeverity);

      
    } else if (dialogMode === "edit" && currentRole.id) {
      const res = await updateRole(currentRole.id, {
        name: currentRole.name,
        permissionIds: currentRole.permissionIds,
      });
      if (!res.success) return;
      show(res.message, Response.Status.SUCCESS as ToastSeverity);

    }

    setDialogVisible(false);
    setCurrentRole({});
  };

  // delete
  const handleDelete = (id: number) => {
    confirmDialog({
      message: "Delete this role?",
      header: "Confirm",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
         const res = await deleteRole(Number(id));
         show(res.message, Response.Status.SUCCESS as ToastSeverity);
        await deleteRole(id);
        setSelectedRoles((prev) => prev.filter((r) => r.id !== id));
      },
    });
  };

  const handleDeleteSelected = () => {
    confirmDialog({
      message: `Delete ${selectedRoles.length} roles?`,
      header: "Confirm",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        await Promise.all(selectedRoles.map((r) => deleteRole(r.id)));
        setSelectedRoles([]);
      },
    });
  };

  // table cell - show permission names
  const permissionsBodyTemplate = (rowData: any) => {
    const rolePermissions: Permission[] =
      rowData.permissions?.map((rp: any) => rp.permission) || [];
  
    if (!rolePermissions.length) {
      return <span className="text-gray-400">No permissions</span>;
    }

    return (
      <div className="flex flex-wrap gap-1">
        {rolePermissions.map((p: any) => (
          <span
            key={p.id}
            className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs"
          >
            {p.name}
          </span>
        ))}
      </div>
    );
  };

  const actionBodyTemplate = (rowData: any) => (
    <SplitButton
      label="Actions"
      size="small"
      model={[
        { label: "Edit", icon: "pi pi-pencil", command: () => openEdit(rowData) },
        { label: "Delete", icon: "pi pi-trash", command: () => handleDelete(rowData.id) },
      ]}
    />
  );

  const header = (
    <div className="flex justify-between items-center w-full">
      <div className="flex gap-2">
        <Button label="Create" icon="pi pi-plus" severity="success" onClick={openNew} size="small" />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          disabled={!selectedRoles.length}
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

  // group permissions by prefix
  const grouped = permissions.reduce((acc: any, perm) => {
    const [prefix] = perm.name.split("_");
    const groupName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(perm);
    return acc;
  }, {});

  return (

    <>

    <BreadCrumb model={breadcrumbItems} home={home} />
      <ConfirmDialog />

    <Card className="card my-3">
        

      {/* Role Dialog */}
      <Dialog
        header={dialogMode === "create" ? "Create Role" : "Edit Role"}
        visible={dialogVisible}
        style={{ width: "50rem" }}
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
          <label htmlFor="name">Role Name</label>
          <InputText
            id="name"
            value={currentRole.name || ""}
            onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label className="font-medium text-lg">Permissions</label>
          <div className="space-y-4 mt-3">
            {Object.entries(grouped).map(([group, perms]) => {
              const permissionsInGroup = perms as Permission[];
              const allChecked = permissionsInGroup.every((p) =>
                currentRole.permissionIds?.includes(p.id)
              );
              const someChecked =
                !allChecked &&
                permissionsInGroup.some((p) =>
                  currentRole.permissionIds?.includes(p.id)
                );

              return (
                <div key={group} className="border rounded-lg shadow-sm p-3">
                  {/* group checkbox */}
                  <div className="flex items-center gap-2 mb-2">
                    <Checkbox
                      inputId={`group-${group}`}
                       checked = {allChecked ? true : someChecked ? null : false}

                      onChange={(e) => {
                        const checked = e.checked ?? false;
                        let newPermissions = currentRole.permissionIds || [];

                        if (checked) {
                          const idsToAdd = permissionsInGroup.map((p) => p.id);
                          newPermissions = Array.from(new Set([...newPermissions, ...idsToAdd]));
                        } else {
                          const idsToRemove = permissionsInGroup.map((p) => p.id);
                          newPermissions = newPermissions.filter((id) => !idsToRemove.includes(id));
                        }

                        setCurrentRole({ ...currentRole, permissionIds: newPermissions });
                      }}
                    />
                    <label htmlFor={`group-${group}`} className="cursor-pointer font-semibold text-gray-700">
                      {group} Permissions
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {permissionsInGroup.map((p) => (
                      <div key={p.id} className="flex items-center gap-2 border p-2 rounded-md shadow-sm">
                        <Checkbox
                          inputId={`perm-${p.id}`}
                          checked={currentRole.permissionIds?.includes(p.id) || false}
                          onChange={(e) => {
                            const checked = e.checked ?? false;
                            let newPermissions = currentRole.permissionIds || [];

                            if (checked) {
                              newPermissions = [...newPermissions, p.id];
                            } else {
                              newPermissions = newPermissions.filter((id) => id !== p.id);
                            }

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
        </div>
      </Dialog>

      {/* DataTable */}
      <DataTable
        value={roles}
        dataKey="id"
        loading={loading}
        selectionMode="checkbox"
        selection={selectedRoles}
        onSelectionChange={(e) => setSelectedRoles(e.value)}
        header={header}
        paginator
        first={page * rows}
        rows={rows}
        rowsPerPageOptions={[5, 10, 20]}
        totalRecords={roles.length}
        onPage={onPageChange}
        stripedRows
        emptyMessage={<div className="text-center text-gray-500 py-2">No roles found...</div>}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} permissions"
        tableStyle={{ minWidth: "50rem" }}
        filters={filters}
        globalFilterFields={["name"]}
        onFilter={(e) => setFilters(e.filters)}
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column field="id" header="Role ID" sortable />
        <Column field="name" header="Role Name" sortable />
        <Column header="Permissions" body={permissionsBodyTemplate} />
        <Column header="" body={actionBodyTemplate} style={{ width: "8rem" }} />
      </DataTable>
    </Card>
    </>
  );
};

export default RolePage;
