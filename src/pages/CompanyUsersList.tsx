import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Search, Loader2, User as UserIcon, Edit2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import UserDrawer from '../components/users/UserDrawer';
import PermissionGate from '../components/PermissionGate';
interface Role {
  id: string;
  roleName: string;
  description: string;
}

interface UserData {
  id: string;
  username: string;
  email: string;
  mobile: string;
  status: string;
  roles?: Role[];
}

export default function CompanyUsersList() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [creating, setCreating] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    username: '',
    email: '',
    mobile: '',
    password: '',
    roleIds: [] as string[],
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response: any = await api.get(`/admin/users`, { skipCache: true });
      const data = Array.isArray(response) ? response : (response.content || []);
      setUsers(data);
    } catch (err: any) {
      console.error('Failed to load users:', err);
      toast.error(err?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = async () => {
    setNewUserForm({ username: '', email: '', mobile: '', password: '', roleIds: [] });
    setIsCreateOpen(true);
    try {
      const rolesRes = await api.get('/admin/roles/available', { skipCache: true });
      setAvailableRoles(Array.isArray(rolesRes) ? rolesRes : []);
    } catch {
      setAvailableRoles([]);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.username.trim() || !newUserForm.email.trim() || !newUserForm.password) {
      toast.error('Full name, email, and password are required.');
      return;
    }
    if (newUserForm.password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    setCreating(true);
    try {
      await api.post('/admin/users', {
        username: newUserForm.username.trim(),
        email: newUserForm.email.trim(),
        mobile: newUserForm.mobile.trim() || undefined,
        password: newUserForm.password,
        roleIds: newUserForm.roleIds,
        status: 'ACTIVE',
      });
      toast.success('User created successfully');
      setIsCreateOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleEditClick = (user: UserData) => {
    setSelectedUser(user);
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedUser(null), 300); // Wait for transition
  };

  const handleSaveSuccess = () => {
    fetchUsers();
  };

  const filteredUsers = users.filter(user => 
    (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (isDrawerOpen) {
    return (
      <div className="max-w-[1400px] mx-auto animate-in fade-in zoom-in-95 duration-300">
        <UserDrawer 
          isOpen={isDrawerOpen} 
          onClose={handleDrawerClose} 
          user={selectedUser} 
          onSuccess={handleSaveSuccess} 
        />
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Users & Access</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage system access, roles, and status for your company users.</p>
        </div>
        <PermissionGate permission="user.create">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 bg-primary hover:opacity-90 text-white px-4 py-2 text-sm font-medium rounded-md shadow-sm transition-opacity"
          >
            <Plus size={16} />
            Add User
          </button>
        </PermissionGate>
      </div>

      <div className="bg-white dark:bg-[#181a1f] p-4 rounded-xl border border-gray-100 dark:border-white/5 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Search users by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-sm focus:outline-none focus:border-primary dark:focus:border-primary text-gray-800 dark:text-gray-200"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-[#181a1f] border border-gray-100 dark:border-white/5 rounded-xl shadow-sm">
           <Loader2 className="animate-spin text-primary mb-4" size={32} />
           <p className="text-gray-500 font-medium">Loading users...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#181a1f] rounded-xl shadow-sm border border-gray-100 dark:border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-white/[0.02] border-b border-gray-100 dark:border-white/5">
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned Roles</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.username?.substring(0, 2).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white text-sm">{user.username}</div>
                          <div className="text-xs text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium ${
                        user.status === 'ACTIVE' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400' 
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-500/10 dark:text-gray-400'
                      }`}>
                        {user.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {user.roles && user.roles.length > 0 ? (
                          user.roles.map(r => (
                            <span key={r.id} className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium bg-primary/10 text-primary dark:text-secondary">
                              {r.roleName}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400 italic">No roles</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button 
                        onClick={() => handleEditClick(user)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-secondary hover:bg-gray-50 dark:hover:bg-white/5 rounded-sm transition-colors"
                      >
                        <Edit2 size={14} />
                        Manage Access
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center">
                        <UserIcon size={32} className="mb-3 opacity-30" />
                        <p className="text-sm font-medium">No users found</p>
                        <p className="text-xs mt-1">Users appear here when HR adds an employee.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#181a1f] rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-white/10 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add System User</h2>
              <button type="button" onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newUserForm.username}
                  onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                  placeholder="e.g. Ananya Rao"
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/15 rounded-md bg-white dark:bg-black/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="user@company.com"
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/15 rounded-md bg-white dark:bg-black/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Mobile</label>
                  <input
                    type="text"
                    value={newUserForm.mobile}
                    onChange={(e) => setNewUserForm({ ...newUserForm, mobile: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/15 rounded-md bg-white dark:bg-black/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Initial Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    placeholder="Min 8 chars"
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/15 rounded-md bg-white dark:bg-black/20"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Assign Roles</label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 border border-gray-200 dark:border-white/10 rounded-md p-2.5">
                  {availableRoles.map((r) => {
                    const checked = newUserForm.roleIds.includes(r.id);
                    return (
                      <label key={r.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setNewUserForm((prev) => ({
                              ...prev,
                              roleIds: checked
                                ? prev.roleIds.filter((id) => id !== r.id)
                                : [...prev.roleIds, r.id],
                            }))
                          }
                        />
                        <span className="text-gray-800 dark:text-gray-200">{r.roleName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-white/15 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-sm font-medium bg-primary text-white rounded-md hover:opacity-90 disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
