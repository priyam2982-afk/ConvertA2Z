/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Settings, ShieldCheck, Trash2, HardDrive, Cpu, HelpCircle } from 'lucide-react';
import { User } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onClearLocalCache: () => void;
}

export default function SettingsModal({ isOpen, onClose, user, onClearLocalCache }: SettingsModalProps) {
  if (!isOpen) return null;

  const handleClearCacheClick = () => {
    if (window.confirm('Are you sure you want to purge local cache? This will reset all active settings and log out of the current session.')) {
      onClearLocalCache();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        
        {/* Close Button */}
        <button
          id="btn-close-settings-modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-6">
          <Settings className="h-5 w-5 text-indigo-600" />
          <h3 className="font-sans text-base font-bold text-slate-900">User Preferences</h3>
        </div>

        {/* Content */}
        <div className="space-y-6 text-xs text-slate-700">
          {/* User Account Info */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Session Credentials</h4>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Account Name</span>
                <span className="font-semibold text-slate-800">{user?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email Address</span>
                <span className="font-semibold text-slate-800">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Plan Level</span>
                <span className="font-semibold text-indigo-700 uppercase">{user?.plan}</span>
              </div>
            </div>
          </div>

          {/* Sizing & Capacity Info */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Active Sizing limits</h4>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <HardDrive className="h-4 w-4 text-indigo-500" />
                  <span>Maximum File Size</span>
                </div>
                <span className="font-bold text-slate-800 font-mono">{user?.plan === 'free' ? '50 MB' : '5,000 MB'}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Cpu className="h-4 w-4 text-indigo-500" />
                  <span>Daily Sizing Conversions</span>
                </div>
                <span className="font-bold text-slate-800 font-mono">{user?.plan === 'free' ? '10 / day' : 'Unlimited'}</span>
              </div>
            </div>
          </div>

          {/* Purge / Danger zone */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <h4 className="font-bold text-rose-500 uppercase tracking-wider text-[10px]">Local storage reset</h4>
            <div className="rounded-xl border border-rose-100 bg-rose-50/20 p-4">
              <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                Wipe all cached cookies, login state, and persistent records from this browser window. This will automatically sign you out.
              </p>
              <button
                id="btn-settings-clear-cache"
                onClick={handleClearCacheClick}
                className="flex items-center justify-center space-x-1.5 w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white py-2 text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Wipe Local Session Cache</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
