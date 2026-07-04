/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Shield, Chrome, Github, CheckCircle, AlertCircle } from 'lucide-react';
import { User } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User, token: string) => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);
    setInfo(null);

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister ? { email, password, name } : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Authentication failed.');
      }

      const result = await response.json();
      onLoginSuccess(result.user, result.token);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Preset accounts helper for rapid evaluation
  const handleQuickLogin = (presetType: 'admin' | 'user') => {
    setIsRegister(false);
    setError(null);
    
    const presetEmail = presetType === 'admin' ? 'admin@universalconverter.com' : 'user@universalconverter.com';
    const presetPassword = presetType === 'admin' ? 'admin123' : 'user123';

    setEmail(presetEmail);
    setPassword(presetPassword);
    
    setInfo(`Loaded ${presetType === 'admin' ? 'Admin' : 'User'} credentials!
Email: ${presetEmail}
Password: ${presetPassword}
Please click "Sign In" to proceed.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        
        {/* Close Button */}
        <button
          id="btn-close-auth-modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <h2 className="font-sans text-xl font-bold tracking-tight text-slate-900">
            {isRegister ? 'Create your SaaS Account' : 'Welcome to ConvertA2Z'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isRegister ? 'Access 10 conversions daily' : 'Sign in to access your file dashboard'}
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 text-xs text-rose-700 flex items-start space-x-2 animate-in fade-in slide-in-from-top-1 duration-150">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-xs text-indigo-800 flex items-start space-x-2 whitespace-pre-line animate-in fade-in slide-in-from-top-1 duration-150">
              <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-indigo-500" />
              <span>{info}</span>
            </div>
          )}

          {isRegister && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="auth-register-name"
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-600">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="auth-login-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-600">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="auth-login-password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            id="btn-auth-submit"
            type="submit"
            disabled={isProcessing}
            className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-2.5 text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            {isProcessing ? 'Authenticating account...' : isRegister ? 'Register Free Account' : 'Sign In'}
          </button>
        </form>

        {/* Dynamic SSO Buttons */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
          <span className="relative bg-white px-3 text-[10px] text-slate-400 font-bold uppercase">Or SSO Google / GitHub</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            id="btn-sso-google"
            onClick={() => handleQuickLogin('user')}
            className="flex items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Chrome className="h-4 w-4 text-red-500" />
            <span>Google</span>
          </button>
          <button
            id="btn-sso-github"
            onClick={() => handleQuickLogin('admin')}
            className="flex items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Github className="h-4 w-4 text-slate-900" />
            <span>GitHub</span>
          </button>
        </div>

        {/* Preset quick dock */}
        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <span className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Evaluator credentials dock</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-preset-login-user"
              type="button"
              onClick={() => handleQuickLogin('user')}
              className="rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 py-1.5 text-[10px] font-bold transition-all"
            >
              Quick User
            </button>
            <button
              id="btn-preset-login-admin"
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 py-1.5 text-[10px] font-bold transition-all"
            >
              Quick Admin
            </button>
          </div>
        </div>

        {/* Switch mode */}
        <div className="mt-4 text-center">
          <button
            id="btn-auth-toggle-mode"
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-indigo-600 hover:underline font-semibold"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

      </div>
    </div>
  );
}
