'use client';

import { useEffect, useState } from 'react';
import CrudPage from '@/components/admin/CrudPage';

type UserRow = {
  id: string;
  name: string;
  email: string;
  role?: { name: string } | null;
  isActive: boolean;
  lastLogin: string | null;
};

export default function UsersPage() {
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    fetch('/api/admin/roles').then((r) => r.json()).then(setRoles);
  }, []);

  return (
    <CrudPage<UserRow>
      title="Admin Users"
      endpoint="/api/admin/users"
      createLabel="Add User"
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'email', label: 'Email', required: true },
        { name: 'password', label: 'Password (leave blank to keep)', required: false },
        { name: 'roleId', label: 'Role', type: 'select', options: roles.map((r) => ({ value: r.id, label: r.name })) },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role.name', label: 'Role', render: (r) => r.role?.name || '—' },
        { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
        { key: 'lastLogin', label: 'Last Login', render: (r) => (r.lastLogin ? new Date(r.lastLogin).toLocaleDateString() : 'Never') },
      ]}
    />
  );
}
