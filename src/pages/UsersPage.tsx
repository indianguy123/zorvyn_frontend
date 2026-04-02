import React, { useEffect, useState, useCallback } from 'react';
import { listUsersApi, updateUserApi, deactivateUserApi } from '../api/users.api';
import { User, Pagination } from '../types';
import { useDebounce } from '../hooks/useDebounce';

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const loadUsers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.status = statusFilter;
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await listUsersApi(params);
      setUsers(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, debouncedSearch]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserApi(userId, { role: newRole });
      loadUsers(pagination.page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeactivate = async (userId: string) => {
    if (!confirm('Are you sure you want to deactivate this user?')) return;
    try {
      await deactivateUserApi(userId);
      loadUsers(pagination.page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to deactivate user');
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      await updateUserApi(userId, { status: 'active' });
      loadUsers(pagination.page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to activate user');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-surface-100">User Management</h1>
        <p className="text-surface-400 mt-0.5 sm:mt-1 text-sm">Manage user accounts, roles, and access</p>
      </div>

      {/* Filters */}
      <div className="glass rounded-xl sm:rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          <input
            id="user-search"
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500 placeholder-surface-500"
          />
          <select
            id="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="">All Roles</option>
            <option value="viewer">Viewer</option>
            <option value="analyst">Analyst</option>
            <option value="admin">Admin</option>
          </select>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users */}
      <div className="glass rounded-xl sm:rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-surface-500">No users found</div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="desktop-table overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700/50">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">User</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Role</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Joined</th>
                    <th className="text-right px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-surface-200">{user.name}</p>
                            <p className="text-xs text-surface-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg bg-surface-800/50 border border-surface-700 text-surface-300 text-xs focus:outline-none focus:border-primary-500"
                        >
                          <option value="viewer">Viewer</option>
                          <option value="analyst">Analyst</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                          user.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-surface-400 whitespace-nowrap">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {user.status === 'active' ? (
                          <button onClick={() => handleDeactivate(user.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Deactivate</button>
                        ) : (
                          <button onClick={() => handleActivate(user.id)} className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">Activate</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="mobile-card-list p-3">
              {users.map((user) => (
                <div key={user.id} className="rounded-xl bg-surface-800/30 p-3.5 border border-surface-700/30">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-surface-200 truncate">{user.name}</p>
                      <p className="text-xs text-surface-500 truncate">{user.email}</p>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${
                      user.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {user.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-surface-700/30">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-surface-500 uppercase">Role:</span>
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="px-2 py-1 rounded-md bg-surface-800/50 border border-surface-700 text-surface-300 text-xs focus:outline-none focus:border-primary-500"
                      >
                        <option value="viewer">Viewer</option>
                        <option value="analyst">Analyst</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-surface-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                      {user.status === 'active' ? (
                        <button onClick={() => handleDeactivate(user.id)} className="text-xs text-red-400 hover:text-red-300">
                          Deactivate
                        </button>
                      ) : (
                        <button onClick={() => handleActivate(user.id)} className="text-xs text-emerald-400 hover:text-emerald-300">
                          Activate
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 border-t border-surface-700/50">
            <p className="text-[10px] sm:text-xs text-surface-500">
              {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </p>
            <div className="flex gap-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => loadUsers(p)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-medium transition-colors ${
                    p === pagination.page ? 'bg-primary-600 text-white' : 'text-surface-400 hover:bg-surface-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersPage;
