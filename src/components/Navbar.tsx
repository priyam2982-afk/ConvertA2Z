/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FileText, User as UserIcon, LogOut, Shield, Zap, History, Settings, FileSpreadsheet, LayoutDashboard, BrainCircuit, ArrowLeftRight } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  onOpenPricing: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSettings: () => void;
}

export default function Navbar({
  user,
  onLogout,
  onOpenLogin,
  onOpenPricing,
  activeTab,
  setActiveTab,
  onOpenSettings
}: NavbarProps) {
  const isPremium = user?.plan === 'premium' || user?.plan === 'admin';
  const maxConversions = 10;
  const currentConversions = user?.conversionsToday || 0;
  const progressPercent = Math.min((currentConversions / maxConversions) * 100, 100);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-900 text-white shadow-sm shrink-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div 
          className="flex cursor-pointer items-center space-x-3" 
          onClick={() => setActiveTab('landing')}
          id="nav-logo"
        >
          <div className="flex items-center space-x-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded shadow-inner text-xs font-bold text-white tracking-wider font-mono">
            <span>A</span>
            <ArrowLeftRight className="h-3 w-3 text-indigo-400 shrink-0" />
            <span>Z</span>
          </div>
          <div>
            <span className="font-sans text-base font-semibold tracking-tight text-white block">
              Convert<span className="text-indigo-400">A2Z</span>
            </span>
            <span className="block text-[9px] font-mono leading-none text-slate-400 uppercase tracking-widest">SaaS Hub</span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1.5 font-sans text-xs font-semibold uppercase tracking-wider">
          <button
            id="tab-btn-landing"
            onClick={() => setActiveTab('landing')}
            className={`px-3 py-2 rounded transition-colors ${
              activeTab === 'landing' ? 'text-indigo-400 bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Features
          </button>
          
          <button
            id="tab-btn-converter"
            onClick={() => {
              if (!user) onOpenLogin();
              else setActiveTab('converter');
            }}
            className={`px-3 py-2 rounded transition-colors ${
              activeTab === 'converter' ? 'text-indigo-400 bg-slate-800 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            File Converter
          </button>

          <button
            id="tab-btn-pdf-tools"
            onClick={() => {
              if (!user) onOpenLogin();
              else setActiveTab('pdf-tools');
            }}
            className={`px-3 py-2 rounded transition-colors ${
              activeTab === 'pdf-tools' ? 'text-indigo-400 bg-slate-800 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            PDF Suite
          </button>

          <button
            id="tab-btn-ai-assistant"
            onClick={() => {
              if (!user) onOpenLogin();
              else setActiveTab('ai-assistant');
            }}
            className={`flex items-center space-x-1 px-3 py-2 rounded transition-colors ${
              activeTab === 'ai-assistant' ? 'text-indigo-400 bg-slate-800 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <BrainCircuit className="h-3.5 w-3.5 text-violet-400 animate-pulse" />
            <span>AI Document Suite</span>
          </button>

          {user && (
            <button
              id="tab-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1 px-3 py-2 rounded transition-colors ${
                activeTab === 'dashboard' ? 'text-indigo-400 bg-slate-800 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
          )}

          {user && user.plan === 'admin' && (
            <button
              id="tab-btn-admin"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-1 px-3 py-2 rounded transition-colors text-amber-400 bg-slate-800/60 hover:bg-slate-800 ${
                activeTab === 'admin' ? 'ring-1 ring-amber-500/30 font-bold' : ''
              }`}
            >
              <Shield className="h-3.5 w-3.5 text-amber-500" />
              <span>Admin Center</span>
            </button>
          )}
        </nav>

        {/* User Stats / Login Actions */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-3">
              {/* Daily Conversion Limit Bar for Free Users */}
              {!isPremium && (
                <div className="hidden lg:block w-32 text-right">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>Daily Limit</span>
                    <span className="font-mono">{currentConversions}/{maxConversions}</span>
                  </div>
                  <div className="mt-1 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Plan Badge */}
              <button 
                id="btn-pricing-badge"
                onClick={onOpenPricing}
                className={`flex items-center space-x-1 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm transition-transform hover:scale-105 ${
                  isPremium 
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                <Zap className={`h-3 w-3 ${isPremium ? 'fill-current' : ''}`} />
                <span>{isPremium ? (user.plan === 'admin' ? 'Admin' : 'Premium') : 'Free Plan'}</span>
              </button>

              {/* User settings / menu button */}
              <div className="flex items-center space-x-1">
                <button
                  id="btn-nav-settings"
                  onClick={onOpenSettings}
                  className="rounded p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Preferences"
                >
                  <Settings className="h-4 w-4" />
                </button>
                <button
                  id="btn-nav-logout"
                  onClick={onLogout}
                  className="rounded p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>

              {/* Avatar circle */}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white border border-slate-700">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <button
                id="btn-nav-login"
                onClick={onOpenLogin}
                className="font-sans text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white px-3 py-1.5 rounded hover:bg-slate-800 transition-colors"
              >
                Sign In
              </button>
              <button
                id="btn-nav-register"
                onClick={onOpenLogin}
                className="font-sans text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded shadow-md transition-colors"
              >
                Get Started
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
