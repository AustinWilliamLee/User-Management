'use client';

import { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { DataTable, DataTableFilterMeta, DataTableFilterMetaData } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { SplitButton } from 'primereact/splitbutton';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { FilterMatchMode, FilterOperator } from 'primereact/api';
import { Role } from '@prisma/client';
import { useRoleStore } from '@/store/roleStore';

const RolePage = () => {
  const { roles, loading, fetchRoles, addRole, updateRole, deleteRole } = useRoleStore();

  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(5);

  // search + filters
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
  });

  // dialog state
  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [currentRole, setCurrentRole] = useState<Partial<Role>>({});

  // fetch roles
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const onPageChange = ({ first, rows }: { first: number; rows: number }) => {
    setPage(Math.floor(first / rows));
    setRows(rows);
  };

  // filters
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
    });
    setGlobalFilterValue('');
    setSelectedRoles([]);
  };

  // dialog handlers
  const openNew = () => {
    setCurrentRole({});
    setDialogMode('create');
    setDialogVisible(true);
  };

  const openEdit = (role: Role) => {
    setCurrentRole(role);
    setDialogMode('edit');
    setDialogVisible(true);
  };

  const saveRole = async () => {
    if (dialogMode === 'create') {
      await addRole(currentRole);
    } else if (dialogMode === 'edit' && currentRole.id) {
      await updateRole(currentRole.id, currentRole);
    }
    setDialogVisible(false);
  };

  // Header UI
  const header = (
    <div className="flex justify-between items-center w-full">
      {/* Left buttons */}
      <div className="flex items-center gap-2">
        <Button label="Create" icon="pi pi-plus" severity="success" onClick={openNew} size="small" />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          disabled={!selectedRoles.length}
          onClick={() => {
            confirmDialog({
              message: `Delete ${selectedRoles.length} selected roles?`,
              header: 'Confirm',
              icon: 'pi pi-exclamation-triangle',
              accept: async () => {
                for (const r of selectedRoles) {
                  await deleteRole(r.id);
                }
                setSelectedRoles([]);
              },
            });
          }}
          size="small"
        />
       <Button type="button" icon="pi pi-filter-slash" label="Clear" outlined onClick={clearFilter} size="small" />

      </div>

      {/* Right search */}
      <div className="flex items-center gap-2">
        <div className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            type="search"
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="Search roles..."
            className="w-56"
          />
        </div>
      </div>
    </div>
  );

  // Actions column
  const actionBodyTemplate = (rowData: Role) => (
    <SplitButton
      label="Actions"
      size="small"
      model={[
        { label: 'Edit', icon: 'pi pi-pencil', command: () => openEdit(rowData) },
        {
          label: 'Delete',
          icon: 'pi pi-trash',
          command: () =>
            confirmDialog({
              message: `Delete role "${rowData.name}"?`,
              header: 'Confirm Delete',
              icon: 'pi pi-exclamation-triangle',
              accept: async () => {
                await deleteRole(rowData.id);
              },
            }),
        },
      ]}
    />
  );

  return (
    <Card>
      <ConfirmDialog />

      {/* Role Dialog */}
      <Dialog
        header={dialogMode === 'create' ? 'Create Role' : 'Edit Role'}
        visible={dialogVisible}
        style={{ width: '30rem' }}
        modal
        className="p-fluid"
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
            value={currentRole.name || ''}
            onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })}
            required
          />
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
        tableStyle={{ minWidth: '50rem' }}
        filters={filters}
        globalFilterFields={['name']}
        onFilter={(e) => setFilters(e.filters)}
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        {/* <Column header="#" body={(_, options) => (options.rowIndex ?? 0) + 1 + page * rows} /> */}
        <Column field="id" header="Role ID" sortable />
        <Column field="name" header="Role Name" sortable />
        <Column header="Actions" body={actionBodyTemplate} style={{ width: '8rem' }} />
      </DataTable>
    </Card>
  );
};

export default RolePage;
