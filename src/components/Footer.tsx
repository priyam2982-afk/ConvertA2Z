/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Phone, MapPin, X, HelpCircle, CheckCircle, ArrowLeftRight } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  const [activeModal, setActiveModal] = useState<'support' | 'contact' | 'privacy' | 'terms' | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setContactSubject('');
      setContactMessage('');
      setActiveModal(null);
    }, 2500);
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1 bg-slate-800 border border-slate-700 px-2 py-1 rounded shadow-inner text-[10px] font-bold text-white tracking-wider font-mono">
              <span>A</span>
              <ArrowLeftRight className="h-2.5 w-2.5 text-indigo-400 shrink-0" />
              <span>Z</span>
            </div>
            <div>
              <span className="font-sans text-base font-extrabold tracking-tight text-white block">
                Convert<span className="text-indigo-400">A2Z</span>
              </span>
              <span className="block text-[10px] text-slate-500 font-mono mt-0.5">
                Military-Grade AES Sandbox • Powered by Gemini 3.5
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
            <button
              id="footer-link-support"
              onClick={() => setActiveModal('support')}
              className="hover:text-white transition-colors"
            >
              Support Center
            </button>
            <button
              id="footer-link-contact"
              onClick={() => setActiveModal('contact')}
              className="hover:text-white transition-colors"
            >
              Contact Us
            </button>
            <button
              id="footer-link-privacy"
              onClick={() => setActiveModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              id="footer-link-terms"
              onClick={() => setActiveModal('terms')}
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </button>
          </div>

          {/* Legal copyrights */}
          <div className="text-[11px] text-slate-600 font-mono">
            &copy; {new Date().getFullYear()} ConvertA2Z Inc. All rights reserved.
          </div>

        </div>
      </div>

      {/* AUXILIARY POPUP DIALOGS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl text-slate-300">
            
            {/* Close */}
            <button
              id="btn-close-footer-modal"
              onClick={() => {
                setActiveModal(null);
                setContactSuccess(false);
              }}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* 1. SUPPORT CENTER */}
            {activeModal === 'support' && (
              <div>
                <h3 className="text-sm font-bold text-white mb-3">Support Help Center</h3>
                <div className="space-y-4 text-xs leading-relaxed">
                  <div className="p-3 bg-slate-800/40 rounded-lg">
                    <h4 className="font-bold text-white">How long are files stored?</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Converted output files are temporarily saved inside our secure isolated storage sandbox. They are deleted automatically and unrecoverably after 24 hours.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/40 rounded-lg">
                    <h4 className="font-bold text-white">Why did my conversion fail?</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Conversions can fail if file structures are corrupted or password-encrypted, or if free upload size limitations (50MB) are exceeded. Try compressing the file or upgrading to SaaS Premium.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/40 rounded-lg">
                    <h4 className="font-bold text-white">Is PDF OCR supported?</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Yes! Load scanned documents inside the "AI Suite" tab to run high-precision OCR character extraction.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. CONTACT US */}
            {activeModal === 'contact' && (
              <div>
                {!contactSuccess ? (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <h3 className="text-sm font-bold text-white">Contact Customer Success</h3>
                    <p className="text-[11px] text-slate-400">Send us a direct ticket. Our response turnaround is generally under 12 hours.</p>
                    
                    <div className="space-y-1.5 text-xs">
                      <label className="block font-bold text-slate-400">Subject Type</label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        placeholder="e.g. Upgrade Assistance, Custom Sizing"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 focus:outline-none focus:border-indigo-500 text-white"
                      />
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <label className="block font-bold text-slate-400">Description Message</label>
                      <textarea
                        id="contact-message"
                        required
                        rows={3}
                        placeholder="Explain your inquiry thoroughly..."
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 focus:outline-none focus:border-indigo-500 text-white"
                      />
                    </div>

                    <button
                      id="btn-submit-contact"
                      type="submit"
                      className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-xs font-bold shadow-md cursor-pointer"
                    >
                      Submit Service Ticket
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-6 space-y-3">
                    <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto animate-bounce" />
                    <h4 className="font-bold text-white text-sm">Ticket Submitted!</h4>
                    <p className="text-xs text-slate-400">Our customer team has queued your ticket.</p>
                  </div>
                )}
              </div>
            )}

            {/* 3. PRIVACY POLICY */}
            {activeModal === 'privacy' && (
              <div className="max-h-80 overflow-y-auto pr-1">
                <h3 className="text-sm font-bold text-white mb-3">Privacy & Security Policies</h3>
                <div className="text-[11px] text-slate-400 space-y-3 leading-relaxed">
                  <p className="font-bold text-slate-200">1. Isolated Buffer System</p>
                  <p>
                    ConvertA2Z processes all incoming document data on server memory caches, translating layouts into standard formats. No information is sold or indexed.
                  </p>
                  <p className="font-bold text-slate-200">2. Complete Retention Erasures</p>
                  <p>
                    Any file cached under our temporary storage system is permanently, unrecoverably purged from physical disks exactly 24 hours after completion. No master records are preserved.
                  </p>
                  <p className="font-bold text-slate-200">3. Encryption Sandboxing</p>
                  <p>
                    All upload pipelines are governed by TLS 1.3 protocol standards.
                  </p>
                </div>
              </div>
            )}

            {/* 4. TERMS OF SERVICE */}
            {activeModal === 'terms' && (
              <div className="max-h-80 overflow-y-auto pr-1">
                <h3 className="text-sm font-bold text-white mb-3">SaaS Terms of Service</h3>
                <div className="text-[11px] text-slate-400 space-y-3 leading-relaxed">
                  <p className="font-bold text-slate-200">1. Permissible Usage</p>
                  <p>
                    Users must not upload files containing malicious software, virus injectors, or copyrighted documents without proper distribution licensing.
                  </p>
                  <p className="font-bold text-slate-200">2. Processing Limitations</p>
                  <p>
                    SaaS Free accounts are limited to 10 file conversions per day and 50MB single file size thresholds. Attempts to circumvent these limits via automated scraping engines can result in account terminations.
                  </p>
                  <p className="font-bold text-slate-200">3. Liability Disclaimer</p>
                  <p>
                    ConvertA2Z is provided "as is" without warranty. We hold zero liabilities for document contents processed under our servers.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </footer>
  );
}
