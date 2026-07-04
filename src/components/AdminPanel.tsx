/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shield, Users, Settings, Activity, Server, AlertTriangle, CheckCircle, RefreshCw, Save, Search, UserCheck } from 'lucide-react';
import { User, SystemSettings, SystemStats } from '../types';

interface AdminPanelProps {
  user: User | null;
}

interface ServerLog {
  timestamp: string;
  type: 'info' | 'warn' | 'error';
  message: string;
}

export default function AdminPanel({ user }: AdminPanelProps) {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [logs, setLogs] = useState<ServerLog[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    maxUploadSizeFree: 50,
    maxUploadSizePremium: 5000,
    maxConversionsFreePerDay: 10,
    autoDeleteDurationHours: 24
  });
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalConversions: 0,
    totalStorageUsed: 0,
    failedConversions: 0,
    successRate: 100
  });

  const [activeSubTab, setActiveSubTab] = useState<'users' | 'settings' | 'logs'>('users');
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchAdminData = async () => {
    try {
      // 1. Fetch Users
      const usersRes = await fetch('/api/admin/users');
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsersList(uData);
      }

      // 2. Fetch Logs
      const logsRes = await fetch('/api/admin/logs');
      if (logsRes.ok) {
        const lData = await logsRes.json();
        setLogs(lData);
      }

      // 3. Fetch Settings
      const settingsRes = await fetch('/api/admin/settings');
      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        setSettings(sData);
      }

      // 4. Fetch Stats
      const statsRes = await fetch('/api/stats');
      if (statsRes.ok) {
        const stData = await statsRes.json();
        setStats(stData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.plan === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  // Handle plan modification
  const handleModifyPlan = async (targetUserId: string, newPlan: 'free' | 'premium' | 'admin') => {
    try {
      const response = await fetch('/api/admin/users/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, plan: newPlan })
      });

      if (response.ok) {
        showToast('User SaaS Plan updated successfully.');
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        showToast('Global SaaS settings updated.');
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const filteredUsers = usersList.filter((u) =>
    u.email.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
    u.name.toLowerCase().includes(searchUserQuery.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center space-x-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl flex items-center space-x-2">
            <Shield className="h-7 w-7 text-amber-600" />
            <span>SaaS Admin Center</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage global configurations, inspect system metrics, and audit system logs.
          </p>
        </div>

        <button
          id="btn-admin-refresh"
          onClick={fetchAdminData}
          className="flex items-center space-x-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 bg-white px-4 py-2.5 text-xs font-bold shadow-sm cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Console</span>
        </button>
      </div>

      {/* ADMIN OVERALL STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="block text-[10px] font-bold text-slate-400 uppercase">Total users</span>
          <span className="block text-xl font-extrabold text-slate-900 mt-1 font-mono">{stats.totalUsers}</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="block text-[10px] font-bold text-slate-400 uppercase">Global Conversions</span>
          <span className="block text-xl font-extrabold text-slate-900 mt-1 font-mono">{stats.totalConversions}</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="block text-[10px] font-bold text-slate-400 uppercase">Server Storage</span>
          <span className="block text-xl font-extrabold text-slate-900 mt-1 font-mono">
            {(stats.totalStorageUsed / (1024 * 1024)).toFixed(1)} MB
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="block text-[10px] font-bold text-slate-400 uppercase">Conversion Health</span>
          <span className="block text-xl font-extrabold text-emerald-600 mt-1 font-mono">{stats.successRate}%</span>
        </div>

      </div>

      {/* TAB SELECTORS */}
      <div className="flex border-b border-slate-200 mb-6 font-sans text-xs font-medium space-x-4">
        <button
          id="btn-admin-tab-users"
          onClick={() => setActiveSubTab('users')}
          className={`pb-2.5 border-b-2 transition-colors ${
            activeSubTab === 'users' ? 'border-amber-600 text-amber-800 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          User Accounts ({usersList.length})
        </button>
        <button
          id="btn-admin-tab-settings"
          onClick={() => setActiveSubTab('settings')}
          className={`pb-2.5 border-b-2 transition-colors ${
            activeSubTab === 'settings' ? 'border-amber-600 text-amber-800 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          SaaS Configuration
        </button>
        <button
          id="btn-admin-tab-logs"
          onClick={() => setActiveSubTab('logs')}
          className={`pb-2.5 border-b-2 transition-colors ${
            activeSubTab === 'logs' ? 'border-amber-600 text-amber-800 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Server System Logs ({logs.length})
        </button>
      </div>

      {/* SUB PANELS */}
      
      {/* Tab A: Users Account Table */}
      {activeSubTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 gap-4">
            <h3 className="text-sm font-bold text-slate-900">User Account Registrar</h3>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="search-admin-users"
                type="text"
                placeholder="Search user profile..."
                value={searchUserQuery}
                onChange={(e) => setSearchUserQuery(e.target.value)}
                className="rounded-lg border border-slate-300 pl-8 pr-3 py-1 text-xs w-48 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold">
                  <th className="py-2.5">Name</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Plan Level</th>
                  <th className="py-2.5 text-right">Lifetime Conv.</th>
                  <th className="py-2.5 text-right">SaaS Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="py-3 font-bold text-slate-800">{u.name}</td>
                    <td className="py-3 text-slate-600 font-mono">{u.email}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.plan === 'admin' ? 'bg-amber-100 text-amber-800' :
                        u.plan === 'premium' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {u.plan.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-slate-500">{u.totalConversions}</td>
                    <td className="py-3 text-right">
                      <select
                        id={`select-plan-mod-${u.id}`}
                        value={u.plan}
                        onChange={(e) => handleModifyPlan(u.id, e.target.value as any)}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        <option value="free">Free</option>
                        <option value="premium">Premium</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab B: Settings Config Form */}
      {activeSubTab === 'settings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm max-w-xl">
          <h3 className="text-sm font-bold text-slate-900 mb-4">SaaS Tier Configurations</h3>

          <div className="space-y-4 text-xs">
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">Free Max Sizing (MB)</label>
                <input
                  id="settings-free-size"
                  type="number"
                  value={settings.maxUploadSizeFree}
                  onChange={(e) => setSettings({ ...settings, maxUploadSizeFree: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">Premium Max Sizing (MB)</label>
                <input
                  id="settings-premium-size"
                  type="number"
                  value={settings.maxUploadSizePremium}
                  onChange={(e) => setSettings({ ...settings, maxUploadSizePremium: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-600">Free Daily Conversions Count Limit</label>
              <input
                id="settings-free-limit"
                type="number"
                value={settings.maxConversionsFreePerDay}
                onChange={(e) => setSettings({ ...settings, maxConversionsFreePerDay: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-600">Automated File Deletion Cycle (Hours)</label>
              <input
                id="settings-cleanup-hours"
                type="number"
                value={settings.autoDeleteDurationHours}
                onChange={(e) => setSettings({ ...settings, autoDeleteDurationHours: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
              />
              <span className="text-[10px] text-slate-400 block">Conversions exceeding this age limit are wiped from sandbox disks automatically.</span>
            </div>

            <button
              id="btn-save-admin-settings"
              onClick={handleSaveSettings}
              disabled={isSavingSettings}
              className="mt-6 flex items-center justify-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 font-bold shadow-sm cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSavingSettings ? 'Saving...' : 'Save Configuration'}</span>
            </button>

          </div>
        </div>
      )}

      {/* Tab C: System logs logs */}
      {activeSubTab === 'logs' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-2">Live Express Server Logs</h3>
          <p className="text-[11px] text-slate-400 mb-4">Diagnostic messages tracking file conversions, cleaning triggers, and administrative actions.</p>

          <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 h-80 overflow-y-auto font-mono text-[10px] text-slate-300 space-y-2">
            {logs.map((log, idx) => (
              <div key={idx} className="flex items-start space-x-2 leading-relaxed">
                <span className="text-slate-500 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className={`shrink-0 uppercase font-bold ${
                  log.type === 'error' ? 'text-rose-500' : log.type === 'warn' ? 'text-amber-500' : 'text-cyan-400'
                }`}>
                  [{log.type}]
                </span>
                <span className="text-slate-200">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
