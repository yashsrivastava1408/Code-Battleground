'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { api } from '@/lib/api';
import { useToast } from '@/components/Toast';
import { useAuthStore } from '@/lib/auth-store';

interface AdminUser {
  id: string;
  username: string;
  email: string;
  rating: number;
  isAdmin: boolean;
  createdAt: string;
  _count: {
    submissions: number;
    participations: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuthStore();
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    try {
      const data = await api<AdminUser[]>('/admin/users');
      setUsers(data);
    } catch {
      toast('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleAdmin(id: string, currentIsAdmin: boolean) {
    if (id === currentUser?.id) {
      toast('You cannot demote yourself.', 'error');
      return;
    }
    try {
      await api(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ isAdmin: !currentIsAdmin }),
      });
      toast(`User ${currentIsAdmin ? 'demoted' : 'promoted'} successfully.`, 'success');
      load();
    } catch {
      toast('Failed to update user role.', 'error');
    }
  }

  return (
    <div className="flex flex-col gap-6 animate-slideUp">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">User Management</h2>
        <div className="text-xs font-bold text-text-muted bg-white/5 px-4 py-2 rounded-full border border-white/5">
          Total Users: {users.length}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/5 bg-surface/30 backdrop-blur-xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 bg-white/5 text-text-muted">
            <tr>
              <th className="px-6 py-4 font-black uppercase tracking-wider">Identity</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-center">Rating</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-center">Activity</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-right">Access Level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-text-muted">
                  Scanning biological signatures...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="group hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-text group-hover:text-primary transition-colors flex items-center gap-2">
                        {u.username}
                        {u.id === currentUser?.id && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded leading-none">YOU</span>}
                      </span>
                      <span className="text-xs text-text-muted">{u.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-mono font-bold text-text">{u.rating}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-4 text-xs font-bold text-text-muted">
                      <span title="Submissions">📋 {u._count.submissions}</span>
                      <span title="Contests">⚔️ {u._count.participations}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant={u.isAdmin ? 'outline' : 'secondary'}
                      className="!text-[10px] !px-3 !py-1.5 uppercase tracking-widest"
                      onClick={() => toggleAdmin(u.id, u.isAdmin)}
                      disabled={u.id === currentUser?.id}
                    >
                      {u.isAdmin ? 'Revoke Admin' : 'Grant Admin'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
