/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Layers, Combine, Split, RotateCw, Type, Lock, ShieldCheck, Upload, Trash2, CheckCircle, AlertCircle, Download, RefreshCw, Sparkles, HelpCircle } from 'lucide-react';
import { User } from '../types';

interface PDFToolsViewProps {
  user: User | null;
  onRefreshStats: () => void;
  onOpenPricing: () => void;
}

interface SelectedFile {
  id: string;
  name: string;
  size: number;
  base64Data: string;
}

type ToolType = 'merge' | 'split' | 'rotate' | 'watermark' | 'protect';

export default function PDFToolsView({ user, onRefreshStats, onOpenPricing }: PDFToolsViewProps) {
  const [activeTool, setActiveTool] = useState<ToolType>('merge');
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultFile, setResultFile] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tool specific parameters
  const [splitPages, setSplitPages] = useState('1,2-3');
  const [rotateAngle, setRotateAngle] = useState('90');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkColor, setWatermarkColor] = useState('#ff0000');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.3);
  const [protectPassword, setProtectPassword] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.type !== 'application/pdf' && !f.name.endsWith('.pdf')) {
        alert('Only PDF files are supported in this tool Suite.');
        continue;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1] || result;
        
        setSelectedFiles((prev) => [
          ...prev,
          {
            id: 'pdf-' + Math.random().toString(36).substring(2, 11),
            name: f.name,
            size: f.size,
            base64Data
          }
        ]);
      };
      reader.readAsDataURL(f);
    }
  };

  const removeFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
    setResultFile(null);
  };

  const handleToolChange = (tool: ToolType) => {
    setActiveTool(tool);
    setResultFile(null);
    setErrorMessage(null);
    // Limit to 1 file for single file operations
    if (tool !== 'merge' && selectedFiles.length > 1) {
      setSelectedFiles((prev) => [prev[0]]);
    }
  };

  const executePDFTool = async () => {
    if (selectedFiles.length === 0) {
      setErrorMessage('Please upload at least one PDF file first.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setResultFile(null);

    // Prepare parameters based on tool
    const parameters: any = {};
    if (activeTool === 'split') parameters.pages = splitPages;
    if (activeTool === 'rotate') parameters.angle = rotateAngle;
    if (activeTool === 'watermark') {
      parameters.text = watermarkText;
      parameters.color = watermarkColor;
      parameters.opacity = watermarkOpacity;
    }
    if (activeTool === 'protect') parameters.password = protectPassword;

    try {
      const response = await fetch('/api/pdf-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: activeTool,
          files: selectedFiles,
          parameters
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Server processing error.');
      }

      const result = await response.json();
      setResultFile(result.convertedFile);
      onRefreshStats();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to process PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* View Title */}
      <div className="mb-8">
        <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Professional PDF Suite</h1>
        <p className="text-sm text-slate-500 mt-1">
          Perform high-fidelity editing operations directly on your PDF pages.
        </p>
      </div>

      {/* PDF Tool Tabs Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-8">
        {[
          { id: 'merge', label: 'Merge PDFs', icon: Combine, desc: 'Combine multiple PDFs' },
          { id: 'split', label: 'Split pages', icon: Split, desc: 'Extract custom page ranges' },
          { id: 'rotate', label: 'Rotate layout', icon: RotateCw, desc: 'Rotate page degrees' },
          { id: 'watermark', label: 'Watermark', icon: Type, desc: 'Add translucent text stamps' },
          { id: 'protect', label: 'Encrypt PDF', icon: Lock, desc: 'Add password security' }
        ].map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              id={`tab-pdf-tool-${tool.id}`}
              onClick={() => handleToolChange(tool.id as ToolType)}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                activeTool === tool.id
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-sm text-indigo-700 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
              }`}
            >
              <Icon className={`h-5 w-5 mb-2 ${activeTool === tool.id ? 'text-indigo-600' : 'text-slate-500'}`} />
              <span className="text-xs">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Column */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Upload PDF Documents</h3>
            <span className="text-xs text-slate-400 font-semibold font-mono">
              {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} added
            </span>
          </div>

          {/* Interactive Upload Panel */}
          {activeTool !== 'merge' && selectedFiles.length >= 1 ? (
            <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/50 mb-4 flex items-center justify-between">
              <div className="flex items-center space-x-3 truncate">
                <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                  PDF
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-bold text-slate-800 truncate">{selectedFiles[0].name}</h4>
                  <p className="text-[10px] font-mono text-slate-400">{(selectedFiles[0].size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button
                id="btn-remove-pdf-solo"
                onClick={() => removeFile(selectedFiles[0].id)}
                className="text-xs font-bold text-rose-500 hover:text-rose-700 hover:underline"
              >
                Change File
              </button>
            </div>
          ) : (
            <div
              id="pdf-drop-target"
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-8 text-center cursor-pointer bg-slate-50/50 hover:bg-slate-50/80 transition-colors mb-4"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept="application/pdf"
                multiple={activeTool === 'merge'}
                onChange={handleFileChange}
                className="hidden"
              />
              <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-700">Upload PDF Documents</h4>
              <p className="text-[10px] text-slate-400 mt-1">Click to browse or drop files directly</p>
            </div>
          )}

          {/* File list for multi-merge */}
          {activeTool === 'merge' && selectedFiles.length > 0 && (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 mb-4">
              {selectedFiles.map((file, idx) => (
                <div key={file.id} className="flex items-center justify-between border border-slate-100 p-3 rounded-lg bg-slate-50/30">
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="text-xs font-mono font-bold text-slate-400">#{idx + 1}</span>
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{file.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    id={`btn-remove-pdf-idx-${idx}`}
                    onClick={() => removeFile(file.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Core Configuration Controls / Parameter Editor */}
          <div className="border-t border-slate-100 pt-4 mt-4">
            <h4 className="text-xs font-bold text-slate-900 mb-3">Tool Parameters Configuration</h4>

            {activeTool === 'merge' && (
              <p className="text-xs text-slate-400 leading-relaxed">
                Add multiple PDF files to the list. They will be compiled together into a single master PDF document based on their order in the queue above.
              </p>
            )}

            {activeTool === 'split' && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-600">Extract Page Range Index</label>
                <input
                  id="split-pages-input"
                  type="text"
                  placeholder="e.g. 1, 2, 4-7"
                  value={splitPages}
                  onChange={(e) => setSplitPages(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400">Specify custom page indexes. Hyphens designate ranges (e.g., "1,2-4").</span>
              </div>
            )}

            {activeTool === 'rotate' && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-600">Rotation Angle</label>
                <select
                  id="rotate-angle-select"
                  value={rotateAngle}
                  onChange={(e) => setRotateAngle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="90">90° Clockwise</option>
                  <option value="180">180° Half Flip</option>
                  <option value="270">270° Counter-Clockwise</option>
                </select>
              </div>
            )}

            {activeTool === 'watermark' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-600">Watermark Text Stamp</label>
                  <input
                    id="watermark-text-input"
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-600">Color Hex</label>
                    <div className="flex items-center space-x-2">
                      <input
                        id="watermark-color-picker"
                        type="color"
                        value={watermarkColor}
                        onChange={(e) => setWatermarkColor(e.target.value)}
                        className="h-7 w-7 rounded-md border-0 p-0 cursor-pointer"
                      />
                      <input
                        id="watermark-color-text"
                        type="text"
                        value={watermarkColor}
                        onChange={(e) => setWatermarkColor(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs w-20 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-600">Opacity ({watermarkOpacity})</label>
                    <input
                      id="watermark-opacity-range"
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.1"
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTool === 'protect' && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-600">Set PDF Security Password</label>
                <input
                  id="protect-password-input"
                  type="password"
                  placeholder="Minimum 6 characters recommended"
                  value={protectPassword}
                  onChange={(e) => setProtectPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400">Lock viewing permissions with enterprise password standards.</span>
              </div>
            )}

            {/* Run Button */}
            <button
              id="btn-run-pdf-tool"
              onClick={executePDFTool}
              disabled={isProcessing || selectedFiles.length === 0}
              className="mt-6 w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-3 text-sm font-semibold shadow-md transition-colors cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Processing document engine...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span className="capitalize">Run {activeTool} Tool</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* Status / Output Panel Column */}
        <div className="space-y-6">
          
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Output Panel</h3>

            {!isProcessing && !resultFile && !errorMessage && (
              <div className="text-center py-12 text-slate-400">
                <HelpCircle className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No documents processed yet. Configure parameters and run the editor.</p>
              </div>
            )}

            {isProcessing && (
              <div className="text-center py-12 text-indigo-600 font-semibold text-xs space-y-3">
                <RefreshCw className="h-8 w-8 mx-auto animate-spin" />
                <p>Generating compiled high-fidelity layout. Please wait...</p>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-700 flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {resultFile && (
              <div className="space-y-4">
                <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
                  <CheckCircle className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-emerald-900">Processing Complete!</h4>
                  <p className="text-[10px] text-emerald-600 mt-1">Successfully compiled document buffer.</p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                      PDF
                    </div>
                    <div className="truncate min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{resultFile.name}</h4>
                      <p className="text-[10px] font-mono text-slate-400">Size: {(resultFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>

                  <a
                    id="btn-pdf-tool-download-result"
                    href={resultFile.url}
                    download
                    className="mt-4 flex w-full items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-xs font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Processed PDF</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Secure Sandbox banner */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/10 p-5">
            <div className="flex items-start space-x-3">
              <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-800">Secure AES PDF Encrypter</h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  All processed documents are fully purged from physical disks every 24 hours. Your passwords and watermark stamps are processed strictly on server-memory caches.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
