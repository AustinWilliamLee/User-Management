'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { ToastSeverity, useToast } from '@/context/ToastContext';
import { privateRoutes } from '@/routes';
import { ColumnMeta } from '@/utils/typeResponse';
import { BreadCrumb } from 'primereact/breadcrumb';
import { Column } from 'primereact/column';
import { MenuItem } from 'primereact/menuitem';
import { Skeleton } from 'primereact/skeleton';
import Response from '@/utils/constants/response';
import { SplitButton } from 'primereact/splitbutton';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import GlobalDialog from '@/components/globals/GlobalDiaglog';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PermissionSchema, permissionSchema } from '@/schemas/permissionSchema';
import ErrorMessage from '@/components/ErrorMessage';
import {
  DataTable,
  DataTableFilterMeta,
  DataTableFilterMetaData,
} from 'primereact/datatable';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { FilterMatchMode, FilterOperator } from 'primereact/api';
import { formatCustomDateTime, parseError } from '@/utils/helper';
import { Can } from '@/components/auth/Can';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermissionStore } from '@/store/permissonStore';
import { Permission } from '@prisma/client';

const COLUMNS: ColumnMeta[] = [
  { field: 'no', header: '#' },
  { field: 'name', header: 'Permission Name' },
  { field: 'createdAt', header: 'Created At' },
  { field: 'updatedAt', header: 'Updated At' },
  { field: 'actions', header: ' ' },
];

const defaultFilters: DataTableFilterMeta = {
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  name: {
    operator: FilterOperator.AND,
    constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }],
  },
};

// start component
const Permissions = () => {
  const { show } = useToast();
  const { hasPermission } = useAuthStore();

  const {
    permissions,
    loading,
    fetchPermissions,
    addPermission,
    updatePermission,
    deletePermission,
  } = usePermissionStore();
  console.log("permissions", permissions);



  const breadcrumbItems: MenuItem[] = [{ label: privateRoutes.permissions.name }];
  const home: MenuItem = { icon: 'pi pi-home', url: '/' };

  const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>([]);
  const [dialogVisible, setDialogVisible] = useState<boolean>(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [filters, setFilters] = useState<DataTableFilterMeta>(defaultFilters);
  const [globalFilterValue, setGlobalFilterValue] = useState<string>('');
  const [page, setPage] = useState(0); // zero-based
  const [rows, setRows] = useState(5); // default rows

  // load data once
  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);




  // form setup
  const form = useForm<PermissionSchema>({
    resolver: zodResolver(permissionSchema),
    mode: 'all',
    reValidateMode: 'onBlur',
    defaultValues: { name: '' },
  });

// createdata
  const createAction = () => {
    setEditingPermission(null);
    form.reset({ name: '' });
    setDialogVisible(true);
  };

  const handleCloseDialog = () => {
    setDialogVisible(false);
    form.reset({ name: '' });
    setEditingPermission(null);
  };

  const onSubmit = async (data: PermissionSchema) => {
    try {
      if (editingPermission) {
        // edit
        const res = await updatePermission(Number(editingPermission.id), data);

        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      } else {
        // create
        const res = await addPermission(data);
        show(res.message, Response.Status.SUCCESS as ToastSeverity);
      }
    } catch (error: unknown) {
      const { errorMsg } = parseError(error);
      show(
        errorMsg || `${editingPermission ? 'Update' : 'Create'} Failed`,
        Response.Status.ERROR as ToastSeverity
      );
    } finally {
      form.reset({ name: '' });
      setDialogVisible(false);
      await fetchPermissions();
    }
  };

  const onEdit = (permission: Permission) => {
    setEditingPermission(permission);
    setDialogVisible(true);
  };

  useEffect(() => {
    if (editingPermission) {
      form.reset({ name: editingPermission.name });
    }
  }, [editingPermission, form]);

  // delete one
  const onDelete = useCallback(
    (permission: Permission) => {
      confirmDialog({
        message: `Are you sure you want to delete "${permission.name}"?`,
        header: 'Confirm Delete',
        icon: 'pi pi-exclamation-triangle',
        accept: async () => {
          try {
            const res = await deletePermission(Number(permission.id));
            show(res.message, Response.Status.SUCCESS as ToastSeverity);
            await fetchPermissions();
          } catch (error: unknown) {
            const { errorMsg } = parseError(error);
            show(errorMsg, Response.Status.ERROR as ToastSeverity);
          }
        },
      });
    },
    [deletePermission, show, fetchPermissions]
  );

  // bulk delete
  const onDeleteSelected = () => {
    if (!selectedPermissions.length) return;

    confirmDialog({
      message: `Are you sure you want to delete ${selectedPermissions.length} selected permissions?`,
      header: 'Confirm Bulk Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await Promise.all(
            selectedPermissions.map((permission) =>
              deletePermission(Number(permission.id))
            )
          );
          await fetchPermissions();
          show(Response.SELECTED_DELETE_SUCCESS, Response.Status.SUCCESS as ToastSeverity);
          setSelectedPermissions([]);
        } catch (error) {
          const { errorMsg } = parseError(error);
          show(errorMsg, Response.Status.ERROR as ToastSeverity);
        }
      },
    });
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

  // dynamic columns
  const dynamicColumns = useMemo(
    () =>
      COLUMNS.map((col) => {
        if (col.field === 'no') {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(_, options) =>
                loading ? <Skeleton width="100%" height="1.5rem" /> : (options.rowIndex ?? 0) + 1 + page * rows
              }
            />
          );
        }
        if (col.field === 'createdAt' || col.field === 'updatedAt') {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(rowData: Permission) =>
                loading ? (
                  <Skeleton width="100%" height="1.5rem" />
                ) : (
                  col.field === "createdAt" ? (
                    formatCustomDateTime(new Date(rowData.createdAt))
                  ) : (
                    formatCustomDateTime(new Date(rowData.updatedAt))
                  )
                )
              }
            />
          );
        }
      
        if (col.field === 'actions' && (hasPermission('PERMISSION_UPDATE') || hasPermission('PERMISSION_DELETE'))) {
          return (
            <Column
              key={col.field}
              header={col.header}
              body={(rowData: Permission) =>
                loading ? (
                  <Skeleton width="80px" height="1.5rem" />
                ) : (
                  <SplitButton
                    label='Action'
                    model={[
                      ...(hasPermission('PERMISSION_UPDATE')
                        ? [{ label: 'Edit', icon: 'pi pi-pencil', command: () => onEdit(rowData) }]
                        : []),
                      ...(hasPermission('PERMISSION_DELETE')
                        ? [{ label: 'Delete', icon: 'pi pi-trash', command: () => onDelete(rowData) }]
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
              loading ? <Skeleton width="100%" height="1.5rem" /> : rowData[col.field]
            }
          />
        );
      }),
    [loading, onDelete, hasPermission, page, rows]
  );

  // pagination handler
  const onPageChange = ({ first, rows }: { first: number; rows: number }) => {
    setPage(Math.floor(first / rows));
    setRows(rows);
  };

  // table header template
  const header = () => (
    <div className="flex justify-between items-center w-full">
      <div className="flex items-center gap-2">
        {/* permssion create button */}
        <Can permission="PERMISSION_CREATE">
          <Button label="New" icon="pi pi-plus" severity="success" onClick={createAction} size="small" />
        </Can>

        {/* permission delete button */}
        <Can permission="PERMISSION_DELETE">
          <Button
            label="Delete"
            icon="pi pi-trash"
            severity="danger"
            disabled={!selectedPermissions.length}
            onClick={onDeleteSelected}
            size="small"
          />
        </Can>

        {/* premission clear all button */}
        <Button type="button" icon="pi pi-filter-slash" label="Clear" outlined onClick={clearFilter} size="small" />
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

  const clearFilter = () => {
    setFilters(defaultFilters);
    setGlobalFilterValue('');
    setSelectedPermissions([]);
  };

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const _filters = { ...filters };
    (_filters['global'] as DataTableFilterMetaData).value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  // premission body template
  return (
    <>
      <BreadCrumb model={breadcrumbItems} home={home} />
      <ConfirmDialog />

      <Card className="card my-3">
        {loading ? (
          renderSkeleton()
        ) : (
          <DataTable
            value={permissions}
            dataKey="id"
            selectionMode="checkbox"
            selection={selectedPermissions}
            onSelectionChange={(e) => setSelectedPermissions(e.value)}
            header={header}
            paginator
            first={page * rows}
            rows={rows}
            rowsPerPageOptions={[5, 10, 20]}
            totalRecords={permissions.length}
            onPage={onPageChange}
            stripedRows
            // filterDisplay="row"
            emptyMessage={<div className="text-center text-gray-500 py-2 font-medium">No data found...</div>}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} permissions"
            filters={filters}
            globalFilterFields={['name']}
            onFilter={(e) => setFilters(e.filters)}
            tableStyle={{ minWidth: '50rem' }}
          >
            <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
            {dynamicColumns}
          </DataTable>
        )}
      </Card>


     {/* premission form */}

      <GlobalDialog
        visible={dialogVisible}
        onClose={handleCloseDialog}
        title={editingPermission ? 'Edit Permission' : 'Create Permission'}
      >

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label>{Response.NAME}</label>
                  <InputText
                    {...field}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ''}
                    placeholder={`Enter your ${Response.NAME}`}
                    className={form.formState.errors.name ? 'p-invalid w-full' : 'w-full'}
                  />
                  <ErrorMessage name="name" />
                </div>
              )}
            />
            <div className="w-full mt-5">
              <Button
                label={editingPermission ? 'Update' : 'Create'}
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
    </>
  );
};

export default Permissions;
