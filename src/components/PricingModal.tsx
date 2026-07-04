/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, Zap, CheckCircle, RefreshCw } from 'lucide-react';
import { User } from '../types';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpgradeSuccess: (newPlan: 'free' | 'premium' | 'admin') => void;
}

export default function PricingModal({ isOpen, onClose, user, onUpgradeSuccess }: PricingModalProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in first.');
      return;
    }

    setIsProcessing(true);

    // Simulate Stripe Gateway API delay
    setTimeout(async () => {
      try {
        const response = await fetch('/api/admin/users/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, plan: 'premium' })
        });

        if (response.ok) {
          setSuccess(true);
          onUpgradeSuccess('premium');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsProcessing(false);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        
        {/* Close button */}
        <button
          id="btn-close-pricing"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {!success ? (
          <div>
            {/* Header */}
            <div className="text-center mb-6">
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-2">
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>SaaS Premium Upgrade</span>
              </span>
              <h2 className="font-sans text-xl font-bold tracking-tight text-slate-900">Unlock Priority Processing</h2>
              <p className="text-xs text-slate-500 mt-1">
                Say goodbye to limits. Get unrestricted batch conversions and 5GB uploads.
              </p>
            </div>

            {/* Matrix details */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
              <h4 className="text-xs font-bold text-slate-800 mb-2">What's included in SaaS Premium:</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center space-x-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Unlimited daily conversions (Standard: 10/day)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>5 GB maximum upload size limit (Standard: 50MB)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Priority processing queue & instant bulk ZIP downloads</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Full access to AI OCR, summaries, translation, and Chat suite</span>
                </li>
              </ul>
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-xs text-slate-500 font-semibold">Monthly subscription:</span>
                <span className="text-lg font-bold text-slate-900">$9.99 <span className="text-xs text-slate-400 font-normal">/ month</span></span>
              </div>
            </div>

            {/* Simulated Payment fields */}
            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Cardholder Name</label>
                <input
                  id="checkout-cardholder-name"
                  type="text"
                  required
                  placeholder="Cardholder Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Card Number</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="checkout-card-number"
                    type="text"
                    required
                    pattern="\d{16}"
                    placeholder="4000 1234 5678 9010 (16 digits)"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Expiry MM/YY</label>
                  <input
                    id="checkout-card-expiry"
                    type="text"
                    required
                    placeholder="12/28"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">CVC CVV</label>
                  <input
                    id="checkout-card-cvc"
                    type="password"
                    required
                    pattern="\d{3}"
                    placeholder="123"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <button
                id="btn-pricing-submit"
                type="submit"
                disabled={isProcessing}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-3 text-sm font-semibold shadow-md transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Processing Stripe authentication...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Upgrade to Premium Plan</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-10 space-y-4">
            <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto animate-bounce" />
            <h2 className="text-xl font-bold text-slate-900">Upgrade Activated!</h2>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
              Your profile is now associated with SaaS Premium. Your daily conversion limits are fully cleared and you can process documents up to 5GB!
            </p>
            <button
              id="btn-pricing-success-close"
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="mt-6 rounded-xl bg-indigo-600 text-white px-6 py-2.5 text-xs font-bold shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Back to Converter
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
