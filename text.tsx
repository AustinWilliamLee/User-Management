'use client';

import { useCallback, useEffect, useState } from 'react';
import { DataTable, DataTableFilterMeta, DataTableFilterMetaData } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { SplitButton } from 'primereact/splitbutton';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Role, User } from '@prisma/client';
import { userService } from '@/services/userService';
import { FilterMatchMode, FilterOperator } from 'primereact/api';
import { BreadCrumb } from 'primereact/breadcrumb';
import { MenuItem } from 'primereact/menuitem';
import { privateRoutes } from '@/routes';
import { MultiSelect } from 'primereact/multiselect';
import { Tag } from 'primereact/tag';
import { ToastSeverity } from '@/context/ToastContext';
import { UserSchema, userSchema } from '@/schemas/userSchema';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export default function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  // const [roles, setRoles] = useState<Role[]>([]);
  // const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  // const [page, setPage] = useState(0);
  // const [rows, setRows] = useState(5);
  // const [loading, setLoading] = useState(false);

  // search filter
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
    email: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
  });
   
  // navigate header
  const breadcrumbItems : MenuItem[] = [{label : privateRoutes.users.name}];
  const home:MenuItem = { icon : 'pi pi-home' , url : '/'}

  // dialog states
  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [currentUser, setCurrentUser] = useState<Partial<User>>({});

  const statusOptions = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Inactive', value: 'INACTIVE' },
  ];

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAll();
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // delete one users
  const onDelte = useCallback(
    async (id: number): Promise<{ success: boolean; message: string; severity?: ToastSeverity }> => {
      try {
        setLoading(true);
        const res = await userService.remove(id);
        if (res.success) {
          setUsers((prev) => prev.filter((u) => u.id !== id));
        }
        return { success: res.success, message: res.message, severity: res.success ? 'success' : 'error' };
      } catch (err: any) {
        console.error('Delete failed:', err);
        return { success: false, message: err.message || 'Delete failed', severity: 'error' };
      } finally {
        setLoading(false);
      }
    },
    []
  )

  const onPageChange = ({ first, rows }: { first: number; rows: number }) => {
    setPage(Math.floor(first / rows));
    setRows(rows);
  };

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    let _filters = { ...filters };
    (_filters['global'] as DataTableFilterMetaData).value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  const clearFilter = () => {
    setFilters({
      global: { value: null, matchMode: FilterMatchMode.CONTAINS },
      name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
      email: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
    });
    setGlobalFilterValue('');
    setSelectedUsers([]);
  };

  const form = useForm<UserSchema>({
    resolver: zodResolver(userSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  // Open dialog
  const openNew = () => {
    // setCurrentUser({});
    // setDialogMode('create');
    // setDialogVisible(true);
    setEditUser(null);
    form.reset();
    setDialogMode('create');
    setDialogVisible(true);
  };

  // edit dialog
  const openEdit = (user: User) => {
    setCurrentUser(user);
    setDialogMode('edit');
    setDialogVisible(true);
  };

  // Save user (create/update)
  const saveUser = async () => {
    try {
      if (dialogMode === 'create') {
        await userService.create(currentUser);
      } else if (dialogMode === 'edit' && currentUser.id) {
        await userService.update(currentUser.id, currentUser);
      }
      await fetchUsers();
      setDialogVisible(false);
    } catch (err) {
      console.error('Save failed:', err);
    }
  };

  // Header UI
  const header = (
    <div className="flex justify-between items-center w-full">
      {/* Left: Create + Delete Selected */}
      <div className="flex items-center gap-2">
        <Button label="User" icon="pi pi-plus" severity="success" onClick={openNew} size="small" />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          disabled={!selectedUsers.length}
          onClick={() => {
            confirmDialog({
              message: `Delete ${selectedUsers.length} selected users?`,
              header: 'Confirm',
              icon: 'pi pi-exclamation-triangle',
              accept: async () => {
                for (const u of selectedUsers) {
                  await userService.remove(Number(u.id));
                }
                await fetchUsers();
                setSelectedUsers([]);
              },
            });
          }}
          size="small"
        />
         {/* <Button label='delete' icon="pi pi-trash" severity="danger" disabled={!selectedUsers.length} onClick={() => { 
           confirmDialog({ */}
              {/* message: `Delete ${selectedUsers.length} selected users?`,
             header: 'Confirm',
             icon: 'pi pi-exclamation-triangle',
             accept: async () => {
           for (const u of selectedUsers) {
                 await onDelte(Number(u.id));
               } */}
         <Button type="button" icon="pi pi-filter-slash" label="Clear" outlined onClick={clearFilter} size="small" />

      </div>

      {/* Right: Search */}
      <div className="flex items-center gap-2">
        <div className="p-input-icon-left">
          <i className="pi pi-search"/>
          <InputText
            type="search"
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="Search users..."
            className="w-56 p-1"
          />
        </div>
      </div>
    </div>
  );

  // Actions column
  const actionBodyTemplate = (rowData: User) => (
    <SplitButton
      label="Actions"
      size="small"
      model={[
        { label: 'View', icon: 'pi pi-eye', command: () => alert(`View user ${rowData.name}`) },
        { label: 'Edit', icon: 'pi pi-pencil', command: () => openEdit(rowData) },
        {
          label: 'Delete',
          icon: 'pi pi-trash',
          command: () =>
            confirmDialog({
              message: `Delete user "${rowData.name}"?`,
              header: 'Confirm Delete',
              icon: 'pi pi-exclamation-triangle',
              accept: async () => {
                await userService.remove(Number(rowData.id));
                await fetchUsers();
              },
            }),
        },
      ]}
    />
  );

  return (
    <>
     <BreadCrumb model={breadcrumbItems} home={home} />
    
    <Card>
      <ConfirmDialog />

      {/* CRUD Dialog popup */}
      <Dialog
         header={dialogMode === 'create' ? 'Create User' : 'Edit User'}
         visible={dialogVisible}
         style={{ width: '30rem' }}
        modal
        className="p-fluid"
        onHide={() => setDialogVisible(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button label="Cancel" icon="pi pi-times" outlined onClick={() => setDialogVisible(false)} />
            <Button label="Save" icon="pi pi-check" onClick={saveUser} />
          </div>
        }
      >
        <div className="field">
          <label htmlFor="name">Name</label>
          <InputText
            id="name"
            value={currentUser.name || ''}
            onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })}
            required
          />
        </div>

        
        <div className="field">
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            type="email"
            value={currentUser.email || ''}
            onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <InputText
            id="password"
            type="password"
            value={currentUser.password || ''}
            onChange={(e) => setCurrentUser({ ...currentUser, password: e.target.value })}
            required={dialogMode === 'create'} // optional for edit
          />
        </div>



             {/* <div className="field">
            <label htmlFor="roles">Roles</label>
            <MultiSelect
              id="roles"
              value={currentUser.roleIds || []}
              options={roles.map((r) => ({ label: r.name, value: r.id }))}
              onChange={(e) => setCurrentUser({ ...currentUser, roleIds: e.value })}
              placeholder="Select roles"
              display="chip"
              className="w-full"
            />
          </div> */}

        <div className="field">
          <label htmlFor="status">Status</label>
          <Dropdown
            id="status"
            value={currentUser.status || 'ACTIVE'}
            options={statusOptions}
            onChange={(e) => setCurrentUser({ ...currentUser, status: e.value })}
            placeholder="Select status"
          />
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
         emptyMessage={<div className="text-center text-gray-500 py-2">No users found...</div>}
         tableStyle={{ minWidth: '60rem' }}
         filters={filters}
         globalFilterFields={['name', 'email']}
         onFilter={(e) => setFilters(e.filters)}
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="id" header="User ID" sortable />
        <Column field="name" header="Name" sortable />
        <Column field="email" header="Email" sortable />
         {/* <Column
    header="Roles"
    body={(rowData: any) => (
      <div className="flex flex-wrap gap-2">
        {rowData.roleIds?.map((id: number) => {
          const role = roles.find((r) => r.id === id);
          return role ? (
            <Tag key={id} value={role.name} severity="info" rounded />
          ) : null;
        })}
      </div>
    )}
    sortable
  /> */}
        {/* <Column field="password" header="Password" /> */}
        {/* <Column field="status" header="Status" sortable /> */}
        <Column header="Actions" body={actionBodyTemplate} style={{ width: '8rem' }} />
      </DataTable>

    </Card>

  </>
  );
}
