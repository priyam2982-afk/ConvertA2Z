/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutGrid, Star, Trash2, Download, Search, HardDrive, FileText, Zap, ChevronRight, Sparkles, RefreshCw, AlertCircle, History } from 'lucide-react';
import { User, ConversionJob } from '../types';

interface DashboardProps {
  user: User | null;
  history: ConversionJob[];
  onRefreshHistory: () => void;
  onRefreshStats: () => void;
  onOpenPricing: () => void;
  setActiveTab: (tab: string) => void;
}

export default function Dashboard({
  user,
  history,
  onRefreshHistory,
  onRefreshStats,
  onOpenPricing,
  setActiveTab
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    onRefreshHistory();
  }, []);

  const isPremium = user?.plan === 'premium' || user?.plan === 'admin';
  const maxStorageMB = isPremium ? 5000 : 50;
  const maxStorageBytes = maxStorageMB * 1024 * 1024;
  const storageUsedBytes = user?.storageUsed || 0;
  const storagePercent = Math.min((storageUsedBytes / maxStorageBytes) * 100, 100);

  // Filter conversions
  const filteredHistory = history.filter((job) =>
    job.sourceFile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (job.convertedFile?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteConversions = history.filter((job) => job.isFavorite);

  // Toggle favorite API
  const handleToggleFavorite = async (jobId: string, isFav: boolean) => {
    try {
      const response = await fetch('/api/history/favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, isFavorite: !isFav })
      });
      if (response.ok) {
        onRefreshHistory();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete single history entry
  const handleDeleteHistoryItem = async (jobId: string) => {
    try {
      const response = await fetch('/api/history/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });
      if (response.ok) {
        onRefreshHistory();
        onRefreshStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all history
  const handleClearAllHistory = async () => {
    if (!window.confirm('Are you sure you want to permanently clear your conversion history and purge all converted files from our server disks?')) {
      return;
    }

    setIsClearing(true);
    try {
      const response = await fetch('/api/history/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id })
      });
      if (response.ok) {
        onRefreshHistory();
        onRefreshStats();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* Title */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Welcome Back, {user?.name}!</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access your statistics, download converted files, and manage your sandbox storage.
          </p>
        </div>

        <button
          id="btn-dash-convert-now"
          onClick={() => setActiveTab('converter')}
          className="mt-4 md:mt-0 flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-xs font-bold shadow-md transition-colors cursor-pointer"
        >
          <span>Convert New File</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* CORE STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Stat 1 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total processed</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
              #
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-slate-950 font-mono">
              {user?.totalConversions || 0}
            </span>
            <span className="text-xs text-slate-400 block mt-1">lifetime file conversions</span>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Storage Consumed</span>
            <HardDrive className="h-5 w-5 text-indigo-500" />
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-mono text-slate-700 font-bold">{(storageUsedBytes / (1024 * 1024)).toFixed(2)} MB</span>
              <span className="text-slate-400">/ {maxStorageMB} MB max</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300" 
                style={{ width: `${storagePercent}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block mt-1.5">purges every 24 hours</span>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="rounded-2xl border-2 border-indigo-600 bg-indigo-50/10 p-6 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
          {/* subtle spark */}
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-20 w-20 rounded-full bg-indigo-500/10 blur-xl"></div>
          
          <div className="flex items-center justify-between relative">
            <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider">Premium Access</span>
            <Zap className={`h-5 w-5 text-indigo-600 ${isPremium ? 'fill-current animate-bounce' : ''}`} />
          </div>
          <div className="relative">
            <h4 className="text-sm font-bold text-slate-900">{isPremium ? 'Unlimited Processing Active' : 'SaaS Free Tier limits'}</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
              {isPremium ? 'You have enterprise tier upload sizing and unrestricted AI models.' : 'Unlock 5GB uploads & priority Gemini models.'}
            </p>
            {!isPremium && (
              <button
                id="btn-dash-upgrade-inline"
                onClick={onOpenPricing}
                className="text-[11px] font-bold text-indigo-700 hover:underline mt-1 block"
              >
                Upgrade to Premium for $9.99/mo &rarr;
              </button>
            )}
          </div>
        </div>

      </div>

      {/* FAVORITE CONVERSIONS MODULE */}
      {favoriteConversions.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center space-x-1">
            <Star className="h-4 w-4 text-amber-500 fill-current" />
            <span>Pinned Conversions ({favoriteConversions.length})</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {favoriteConversions.map((job) => (
              <div key={job.id} className="rounded-xl border border-amber-200 bg-amber-50/20 p-4 flex items-start justify-between">
                <div className="flex items-start space-x-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                    PDF
                  </div>
                  <div className="truncate min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 truncate" title={job.sourceFile.name}>
                      {job.sourceFile.name}
                    </h4>
                    <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                      Completed {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <a
                    id={`pinned-download-${job.id}`}
                    href={job.convertedFile?.url}
                    download
                    className="p-1 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-white border border-slate-200/50 shadow-sm"
                    title="Download File"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <button
                    id={`pinned-unstar-${job.id}`}
                    onClick={() => handleToggleFavorite(job.id, true)}
                    className="p-1 text-amber-500 hover:text-slate-400 rounded-lg hover:bg-white"
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAILED RECENT CONVERSIONS HISTORY TABLE */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        
        {/* Table Controls Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50 gap-4">
          <div className="flex items-center space-x-2">
            <History className="h-4 w-4 text-indigo-500" />
            <h3 className="font-sans text-sm font-bold text-slate-900">Conversion Archives</h3>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="search-history-input"
                type="text"
                placeholder="Search conversion names..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs w-48 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Clear All Button */}
            {history.length > 0 && (
              <button
                id="btn-clear-all-history"
                onClick={handleClearAllHistory}
                disabled={isClearing}
                className="text-xs font-semibold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200/40 transition-colors"
              >
                {isClearing ? 'Clearing...' : 'Purge All Files'}
              </button>
            )}
          </div>
        </div>

        {/* List Content */}
        {filteredHistory.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No conversions match your query. Go ahead and process some files first!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredHistory.map((job) => (
              <div key={job.id} className="p-6 transition-colors hover:bg-slate-50/30">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  
                  {/* Left Column: File descriptions */}
                  <div className="flex items-start space-x-3 min-w-0 flex-1">
                    <div className="h-9 w-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 uppercase">
                      {job.sourceFile.type}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-bold text-slate-800 truncate" title={job.sourceFile.name}>
                          {job.sourceFile.name}
                        </span>
                        <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
                        <span className="text-xs font-bold text-indigo-700 font-mono uppercase">
                          {job.targetFormat}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Completed {new Date(job.createdAt).toLocaleString()} • Size: {(job.sourceFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex items-center space-x-3 shrink-0">
                    {/* Star toggle */}
                    <button
                      id={`btn-favorite-toggle-${job.id}`}
                      onClick={() => handleToggleFavorite(job.id, !!job.isFavorite)}
                      className="p-1 rounded-lg text-slate-300 hover:text-amber-500 hover:bg-slate-50"
                      title={job.isFavorite ? "Unpin" : "Pin"}
                    >
                      <Star className={`h-4 w-4 ${job.isFavorite ? 'text-amber-500 fill-current' : 'text-slate-300'}`} />
                    </button>

                    {/* Download link */}
                    <a
                      id={`btn-download-history-item-${job.id}`}
                      href={job.convertedFile?.url}
                      download
                      className="flex items-center space-x-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 text-xs font-bold transition-colors"
                      title="Download again"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Download</span>
                    </a>

                    {/* Trash Delete */}
                    <button
                      id={`btn-delete-history-item-${job.id}`}
                      onClick={() => handleDeleteHistoryItem(job.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete Permanently"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
