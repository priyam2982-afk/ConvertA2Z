/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldAlert, Lock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { User } from '../types';

interface ChangePasswordModalProps {
  isOpen: boolean;
  user: User | null;
  token: string | null;
  onSuccess: (updatedUser: User) => void;
}

export default function ChangePasswordModal({ isOpen, user, token, onSuccess }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('admin123'); // prefilled default
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword === 'admin123') {
      setError('You must choose a new password that is different from the default "admin123".');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update password.');
      }

      const result = await response.json();
      setSuccess(true);
      setTimeout(() => {
        onSuccess(result.user);
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-2xl border border-rose-100 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 mb-4 animate-bounce">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h3 className="font-sans text-lg font-bold tracking-tight text-slate-900 animate-pulse">
            Mandatory Security Update
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            For secure deployment compliance, you must change your default administrator password upon your first login.
          </p>
        </div>

        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle className="h-5 w-5 animate-pulse" />
            </div>
            <p className="text-xs font-bold text-emerald-800">Password Changed Successfully!</p>
            <p className="text-[11px] text-slate-500">Unlocking administrator console access...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 text-xs text-rose-700 flex items-start space-x-2 animate-shake">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600">Current Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="pwd-current"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-rose-500 focus:outline-none bg-slate-50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="pwd-new"
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="pwd-confirm"
                  type="password"
                  required
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              id="btn-pwd-change-submit"
              type="submit"
              disabled={isProcessing}
              className="w-full flex items-center justify-center space-x-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white py-2.5 text-xs font-bold shadow-md transition-colors cursor-pointer mt-2"
            >
              {isProcessing && <RefreshCw className="h-3 w-3 animate-spin mr-1" />}
              <span>{isProcessing ? 'Updating credential...' : 'Update & Proceed'}</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
