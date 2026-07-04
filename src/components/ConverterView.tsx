/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, X, AlertCircle, FileText, ArrowRight, Play, CheckCircle, Download, RefreshCw, Star, Layers, MessageSquare, BookOpen, Languages, ShieldCheck, HelpCircle } from 'lucide-react';
import { User, FileMetadata, ConversionJob } from '../types';

interface ConverterViewProps {
  user: User | null;
  onRefreshStats: () => void;
  onOpenPricing: () => void;
  setActiveTab: (tab: string) => void;
  setAiContextFile: (file: any) => void;
}

interface QueuedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  targetFormat: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  resultUrl?: string;
  error?: string;
  convertedSize?: number;
}

export default function ConverterView({
  user,
  onRefreshStats,
  onOpenPricing,
  setActiveTab,
  setAiContextFile
}: ConverterViewProps) {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Recommended format helper
  const recommendFormat = (ext: string): string => {
    const docFormats = ['docx', 'doc', 'txt', 'rtf', 'odt', 'csv', 'xls', 'xlsx', 'ods', 'ppt', 'pptx', 'epub', 'md', 'html', 'xml'];
    const imageFormats = ['png', 'jpg', 'jpeg', 'webp', 'heic', 'bmp', 'gif', 'tiff', 'svg'];
    if (ext === 'pdf') return 'docx';
    if (docFormats.includes(ext) || imageFormats.includes(ext)) return 'pdf';
    return 'pdf';
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Add Files to Queue
  const handleFilesAdded = (files: FileList | null) => {
    if (!files) return;

    // Check size limitations (50MB for Free Users)
    const limitMB = user?.plan === 'free' ? 50 : 5000;
    const limitBytes = limitMB * 1024 * 1024;

    const newQueued: QueuedFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > limitBytes) {
        showToast(`File "${f.name}" exceeds your plan limit of ${limitMB}MB. Please upgrade to convert large files!`);
        continue;
      }

      const ext = f.name.split('.').pop()?.toLowerCase() || '';
      newQueued.push({
        id: 'q-' + Math.random().toString(36).substring(2, 11),
        file: f,
        name: f.name,
        size: f.size,
        type: ext,
        targetFormat: recommendFormat(ext),
        status: 'pending',
        progress: 0
      });
    }

    setQueue((prev) => [...prev, ...newQueued]);
  };

  // Drag & Drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesAdded(e.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const changeTargetFormat = (id: string, format: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, targetFormat: format } : item))
    );
  };

  // Individual Conversion Run
  const convertSingleFile = async (item: QueuedFile) => {
    // Set status to processing
    setQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: 'processing', progress: 15 } : q))
    );

    try {
      // 1. Read file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(',')[1] || result;
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(item.file);
      });

      const fileBase64 = await base64Promise;

      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, progress: 45 } : q))
      );

      // 2. Upload file & convert in single API call
      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: item.name,
          fileBase64,
          targetFormat: item.targetFormat,
          userId: user?.id || 'anonymous'
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error during conversion.');
      }

      const job: ConversionJob = await response.json();

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: 'completed',
                progress: 100,
                resultUrl: job.convertedFile?.url,
                convertedSize: job.convertedFile?.size
              }
            : q
        )
      );

      onRefreshStats();
      showToast(`"${item.name}" converted successfully!`);
    } catch (err: any) {
      console.error(err);
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, status: 'failed', error: err.message, progress: 0 } : q
        )
      );
    }
  };

  // Convert All Files in queue
  const convertAll = async () => {
    const pendingJobs = queue.filter((item) => item.status === 'pending' || item.status === 'failed');
    if (pendingJobs.length === 0) return;

    for (const job of pendingJobs) {
      await convertSingleFile(job);
    }
  };

  const getFormatOptions = (sourceExt: string): string[] => {
    const ext = sourceExt.toLowerCase();
    const docFormats = ['docx', 'doc', 'txt', 'rtf', 'odt', 'csv', 'xls', 'xlsx', 'ods', 'ppt', 'pptx', 'epub', 'md', 'html', 'xml'];
    const imageFormats = ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif', 'tiff', 'svg'];
    const audioFormats = ['mp3', 'wav', 'aac', 'ogg', 'flac'];
    const videoFormats = ['mp4', 'mov', 'webm', 'avi', 'mkv'];

    if (ext === 'pdf') {
      return ['docx', 'txt', 'html', 'png', 'jpg'];
    }

    if (docFormats.includes(ext)) {
      return ['pdf', 'txt', 'html'];
    }

    if (imageFormats.includes(ext)) {
      return ['pdf', 'png', 'jpg', 'webp'];
    }

    if (audioFormats.includes(ext)) {
      return ['wav', 'mp3', 'aac', 'ogg', 'flac'];
    }

    if (videoFormats.includes(ext)) {
      return ['mp4', 'webm', 'mov'];
    }

    return ['pdf'];
  };

  // Helper to trigger fast AI actions on completed items
  const handleAiAction = async (item: QueuedFile, actionTab: string) => {
    // Convert to base64 for passing to state
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1] || result;
      
      setAiContextFile({
        name: item.name,
        base64: base64Data,
        mimeType: item.type === 'pdf' ? 'application/pdf' : `image/${item.type}`
      });
      setActiveTab(actionTab);
    };
    reader.readAsDataURL(item.file);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center space-x-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-bounce">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">ConvertA2Z Conversions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Drag files, select targets, and process instantly inside our encrypted sandbox.
          </p>
        </div>
        
        {user?.plan === 'free' && (
          <div className="mt-4 md:mt-0 rounded-xl bg-amber-50 border border-amber-200/60 p-3 flex items-start space-x-2 max-w-sm">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-800">Free Account Processing Limit</h4>
              <p className="text-[11px] text-amber-700/90 mt-0.5">
                Maximum file size: 50MB. Upgrade to SaaS Premium to batch convert folders up to 5GB!
              </p>
              <button 
                id="btn-converter-upgrade"
                onClick={onOpenPricing} 
                className="text-[11px] font-bold text-indigo-700 hover:underline mt-1 block"
              >
                Upgrade to Premium Plan &rarr;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DRAG AND DROP ZONE */}
      <div
        id="drag-drop-zone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all ${
          isDragging 
            ? 'border-indigo-600 bg-indigo-50/40' 
            : 'border-slate-300 hover:border-indigo-400 bg-white/50 hover:bg-white/80'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          multiple
          className="hidden"
          onChange={(e) => handleFilesAdded(e.target.files)}
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 mb-4 shadow-sm">
          <Upload className="h-6 w-6" />
        </div>

        <h3 className="font-sans text-lg font-bold text-slate-800">Drag & Drop Files Here</h3>
        <p className="text-sm text-slate-500 mt-1">or click anywhere to browse local directories</p>
        <span className="block text-xs font-mono text-slate-400 mt-4">
          Supports PDF, DOCX, XLSX, PPTX, Images (PNG, JPG, SVG, WebP), Audio (MP3, WAV), & Video (MP4)
        </span>
      </div>

      {/* CONVERSION QUEUE MANAGER */}
      {queue.length > 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
            <div>
              <span className="font-sans text-sm font-bold text-slate-900">Conversion Queue</span>
              <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 font-mono">
                {queue.length} file{queue.length > 1 ? 's' : ''}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                id="btn-clear-queue"
                onClick={() => setQueue([])}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Clear Queue
              </button>
              <button
                id="btn-convert-all"
                onClick={convertAll}
                className="flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Convert All Queue</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {queue.map((item) => (
              <div key={item.id} className="p-6 transition-colors hover:bg-slate-50/50">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  
                  {/* File Info */}
                  <div className="flex items-start space-x-3 min-w-0 flex-1">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-slate-800 truncate" title={item.name}>
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Size: {(item.size / (1024 * 1024)).toFixed(2)} MB • Format: <span className="uppercase font-semibold text-slate-500">{item.type}</span>
                      </p>
                    </div>
                  </div>

                  {/* Format Selector */}
                  {item.status === 'pending' && (
                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-xs text-slate-500 font-semibold">Convert to:</span>
                      <select
                        id={`target-format-select-${item.id}`}
                        value={item.targetFormat}
                        onChange={(e) => changeTargetFormat(item.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none"
                      >
                        {getFormatOptions(item.type).map((f) => (
                          <option key={f} value={f}>
                            {f.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Status / Actions */}
                  <div className="flex items-center space-x-4 shrink-0">
                    
                    {/* Status badges */}
                    {item.status === 'processing' && (
                      <div className="flex items-center space-x-1.5 text-xs text-indigo-600 font-bold">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Processing ({item.progress}%)</span>
                      </div>
                    )}

                    {item.status === 'completed' && (
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1 text-xs text-emerald-600 font-bold">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Finished</span>
                        </div>
                        <a
                          id={`download-converted-${item.id}`}
                          href={item.resultUrl}
                          download
                          className="flex items-center space-x-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 text-xs font-bold border border-emerald-200 transition-colors"
                        >
                          <Download className="h-3 w-3" />
                          <span>Download</span>
                        </a>
                      </div>
                    )}

                    {item.status === 'failed' && (
                      <div className="flex items-center space-x-2 text-xs text-rose-600 font-bold">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>Failed</span>
                      </div>
                    )}

                    {/* Single Row Controls */}
                    <div className="flex items-center space-x-1">
                      {(item.status === 'pending' || item.status === 'failed') && (
                        <button
                          id={`btn-start-convert-${item.id}`}
                          onClick={() => convertSingleFile(item)}
                          className="rounded-lg p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 transition-colors"
                          title="Convert File"
                        >
                          <Play className="h-4 w-4 fill-current" />
                        </button>
                      )}
                      {item.status !== 'processing' && (
                        <button
                          id={`btn-remove-queue-${item.id}`}
                          onClick={() => removeFile(item.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          title="Remove"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                  </div>

                </div>

                {/* Progress bar on processing */}
                {item.status === 'processing' && (
                  <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-300"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                )}

                {/* Post Conversion smart AI utilities handles */}
                {item.status === 'completed' && item.targetFormat === 'pdf' && (
                  <div className="mt-4 flex flex-wrap gap-2 items-center border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-400 font-semibold">Post-Conversion AI & PDF Tools:</span>
                    <button
                      id={`btn-post-summarize-${item.id}`}
                      onClick={() => handleAiAction(item, 'ai-assistant')}
                      className="flex items-center space-x-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2 py-1 text-[11px] font-semibold border border-indigo-100"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>AI Summarize</span>
                    </button>
                    <button
                      id={`btn-post-chat-${item.id}`}
                      onClick={() => handleAiAction(item, 'ai-assistant')}
                      className="flex items-center space-x-1 rounded-md bg-violet-50 hover:bg-violet-100 text-violet-700 px-2 py-1 text-[11px] font-semibold border border-violet-100"
                    >
                      <MessageSquare className="h-3 w-3" />
                      <span>AI Chat</span>
                    </button>
                    <button
                      id={`btn-post-watermark-${item.id}`}
                      onClick={() => setActiveTab('pdf-tools')}
                      className="flex items-center space-x-1 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 px-2 py-1 text-[11px] font-semibold border border-slate-200"
                    >
                      <Layers className="h-3 w-3" />
                      <span>Watermark PDF</span>
                    </button>
                  </div>
                )}

                {/* Error Banner */}
                {item.status === 'failed' && item.error && (
                  <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{item.error}</span>
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sandbox security notice card */}
      <div className="mt-12 rounded-2xl border border-indigo-100 bg-gradient-to-tr from-slate-50 to-indigo-50/20 p-6 flex items-start space-x-4">
        <ShieldCheck className="h-6 w-6 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-sans text-sm font-bold text-slate-800">Secure AES-256 Storage & Auto-Cleanup sandbox</h4>
          <p className="text-xs text-slate-500 leading-relaxed mt-1">
            ConvertA2Z uses end-to-end memory buffers for processing files. Converted output files are retained inside a secure container cache and deleted permanently and unrecoverably after 24 hours. No manual intervention required.
          </p>
        </div>
      </div>

    </div>
  );
}
