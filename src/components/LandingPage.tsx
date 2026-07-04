/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, FileText, Zap, BrainCircuit, ShieldAlert, Sparkles, FileCode, Music, Film, Check, Layers, Image, Minimize, LayoutGrid, Cpu } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onOpenPricing: () => void;
  setActiveTab: (tab: string) => void;
  user: any;
}

export default function LandingPage({
  onGetStarted,
  onOpenPricing,
  setActiveTab,
  user
}: LandingPageProps) {
  
  const handleFeatureClick = (tab: string) => {
    if (!user) {
      onGetStarted();
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="relative isolate overflow-hidden bg-gradient-to-b from-slate-50 to-white pb-16">
      
      {/* Background blobs */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72rem]"></div>
      </div>

      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 lg:pt-20">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 rounded bg-indigo-50 border border-indigo-200 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-6">
            <Sparkles className="h-3 w-3" />
            <span>Next-Generation AI File Processing Suite</span>
          </div>

          <h1 className="font-sans text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl max-w-4xl mx-auto leading-tight">
            CCCCCCCCCCCCCCCCCCConvert almost <span className="text-indigo-600">any file format</span> to PDF and back, instantly.
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-500 max-w-2xl mx-auto font-medium">
            A premium full-stack suite offering batch file conversion, high-fidelity OCR, AI-powered document summarization, multi-page PDF utilities, and military-grade encryption.
          </p>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              id="hero-get-started"
              onClick={() => handleFeatureClick('converter')}
              className="group flex items-center space-x-2 rounded bg-indigo-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-indigo-700 transition-all cursor-pointer"
            >
              <span>Launch File Converter</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              id="hero-explore-ai"
              onClick={() => handleFeatureClick('ai-assistant')}
              className="flex items-center space-x-2 rounded border border-slate-200 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <BrainCircuit className="h-4 w-4 text-indigo-600" />
              <span>Explore AI Tools</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual File Matrix Widget */}
      <div className="mx-auto max-w-5xl px-4 mt-12 sm:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            
            <div className="rounded border border-slate-100 bg-slate-50 p-4 transition-all">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded bg-indigo-100 text-indigo-700 mb-2">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Documents</h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1">DOCX, XLSX, PPTX, TXT, CSV, MD</p>
            </div>

            <div className="rounded border border-slate-100 bg-slate-50 p-4 transition-all">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded bg-emerald-100 text-emerald-700 mb-2">
                <Image className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Images</h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1">PNG, JPG, WEBP, BMP, SVG, TIFF</p>
            </div>

            <div className="rounded border border-slate-100 bg-slate-50 p-4 transition-all">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded bg-amber-100 text-amber-700 mb-2">
                <Music className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Audio Engine</h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1">MP3, WAV, AAC, OGG, FLAC</p>
            </div>

            <div className="rounded border border-slate-100 bg-slate-50 p-4 transition-all">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded bg-rose-100 text-rose-700 mb-2">
                <Film className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Video</h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1">MP4, MOV, WEBM, AVI, MKV</p>
            </div>

          </div>
        </div>
      </div>

      {/* Core Feature Grid */}
      <div className="mx-auto max-w-7xl px-4 mt-24 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Three Powerful Modules, One Platform</h2>
          <p className="mt-4 text-slate-500">Every tool you need to merge, split, compress, and edit documents in a cohesive, premium dashboard environment.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          
          {/* Card 1 */}
          <div className="relative flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-slate-300">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded bg-indigo-600 text-white shadow-sm">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">1. Instant Format Converter</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed font-medium">
                Auto-detects file types and recommends optimal conversions. Easily batch-upload files, monitor live conversion pipelines, and download ZIP archives in bulk.
              </p>
            </div>
            <button
              id="feature-btn-conv"
              onClick={() => handleFeatureClick('converter')}
              className="mt-5 flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <span>Launch converter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Card 2 */}
          <div className="relative flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-slate-300">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded bg-indigo-600 text-white shadow-sm">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">2. Professional PDF Suite</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed font-medium">
                Perform heavy editing inside your browser. Merge split sheets, rotate page indexing, design translucent custom text watermarks, or password protect documents with strong cryptographic standards.
              </p>
            </div>
            <button
              id="feature-btn-pdf"
              onClick={() => handleFeatureClick('pdf-tools')}
              className="mt-5 flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <span>Explore PDF suite</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Card 3 */}
          <div className="relative flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-slate-300">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded bg-indigo-600 text-white shadow-sm">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">3. AI Document Intelligence</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed font-medium">
                Leverage advanced Gemini 3.5 models to chat directly with PDFs, generate comprehensive study briefs, automatically translate sheets, extract OCR text from images, or generate pristine drafts.
              </p>
            </div>
            <button
              id="feature-btn-ai"
              onClick={() => handleFeatureClick('ai-assistant')}
              className="mt-5 flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <span>Access AI assistant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Trust & Security Banner */}
      <div className="mx-auto max-w-7xl px-4 mt-20 sm:px-6">
        <div className="rounded-lg bg-slate-900 py-10 px-8 sm:px-12 md:py-12 md:px-16 shadow-md relative overflow-hidden border border-slate-800">
          <div className="absolute right-0 top-0 -translate-y-12 translate-x-12 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded bg-slate-800 text-indigo-400 mb-4 border border-slate-700">
                <Minimize className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl uppercase tracking-wide">Enterprise-Grade Security Sandbox</h2>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed font-medium">
                We take security seriously. All uploads undergo automatic antivirus scanning, stay encrypted in a temporary container sandbox, and undergo complete, unrecoverable deletion after 24 hours. Your documents are strictly your business.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded border border-slate-800 bg-slate-950/40 p-4">
                <span className="block text-lg font-bold text-white font-mono">100% Secure</span>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Antivirus Scanning</span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/40 p-4">
                <span className="block text-lg font-bold text-white font-mono">Auto-Cleanup</span>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">24 Hour Purges</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing / CTA */}
      <div className="mx-auto max-w-7xl px-4 mt-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xl font-bold text-slate-900 uppercase tracking-wide">Simple, Transparent Pricing</h2>
          <p className="mt-2 text-xs text-slate-500 font-semibold">Upgrade to unlock unlimited processing capacity, larger file uploads, and bulk conversion speed.</p>
        </div>

        <div className="mx-auto max-w-3xl grid grid-cols-1 gap-6 sm:grid-cols-2">
          
          {/* Free Plan */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Free Plan</h3>
            <p className="mt-1 text-xs text-slate-500 font-medium">Perfect for quick, one-off document conversions.</p>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-extrabold text-slate-900 font-mono">$0</span>
              <span className="ml-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">/ forever</span>
            </div>
            
            <ul className="mt-6 space-y-3.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>10 conversions per day</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Up to 50 MB file size limit</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Basic PDF suite access</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Standard conversion speeds</span>
              </li>
            </ul>

            <button
              id="pricing-free-cta"
              onClick={() => handleFeatureClick('converter')}
              className="mt-8 block w-full rounded border border-slate-300 py-2 text-center text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Get Started Free
            </button>
          </div>

          {/* Premium Plan */}
          <div className="rounded-lg border border-indigo-600 bg-white p-6 shadow-sm relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded bg-indigo-600 px-3 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
              POPULAR CHOICE
            </div>
            
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">SaaS Premium</h3>
            <p className="mt-1 text-xs text-slate-500 font-medium">For heavy-duty users and professionals.</p>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-extrabold text-slate-900 font-mono">$9.99</span>
              <span className="ml-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">/ month</span>
            </div>

            <ul className="mt-6 space-y-3.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                <span className="font-bold text-slate-900">Unlimited conversions</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                <span>Up to 5 GB file size limit</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                <span>Priority queue processing</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                <span>Unlimited batch conversions</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                <span className="font-bold text-violet-700">Priority AI Document Suite</span>
              </li>
            </ul>

            <button
              id="pricing-premium-cta"
              onClick={onOpenPricing}
              className="mt-8 block w-full rounded bg-indigo-600 py-2 text-center text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Upgrade Now
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
