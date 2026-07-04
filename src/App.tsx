/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import ConverterView from './components/ConverterView';
import PDFToolsView from './components/PDFToolsView';
import AIAssistantView from './components/AIAssistantView';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import LoginModal from './components/LoginModal';
import PricingModal from './components/PricingModal';
import SettingsModal from './components/SettingsModal';
import ChangePasswordModal from './components/ChangePasswordModal';
import Footer from './components/Footer';
import { User, ConversionJob } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [history, setHistory] = useState<ConversionJob[]>([]);
  const [aiContextFile, setAiContextFile] = useState<any>(null);

  // Modal states
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Initialize Session from LocalStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('uc_auth_token');
    if (savedToken) {
      setToken(savedToken);
      fetchMe(savedToken);
    }
  }, []);

  const fetchMe = async (authToken: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        // Token expired or invalid
        handleLogout();
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handleLoginSuccess = (loggedInUser: User, sessionToken: string) => {
    setUser(loggedInUser);
    setToken(sessionToken);
    localStorage.setItem('uc_auth_token', sessionToken);
    setActiveTab('dashboard');
    fetchHistory(loggedInUser.id);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('uc_auth_token');
    setActiveTab('landing');
    setHistory([]);
    setAiContextFile(null);
  };

  const handleClearLocalCache = () => {
    handleLogout();
  };

  const fetchHistory = async (userId?: string) => {
    const id = userId || user?.id;
    if (!id) return;

    try {
      const response = await fetch(`/api/history?userId=${id}`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  const fetchStats = async () => {
    if (token) {
      await fetchMe(token);
    }
  };

  const handleUpgradeSuccess = (newPlan: 'free' | 'premium' | 'admin') => {
    if (user) {
      setUser({ ...user, plan: newPlan });
    }
  };

  // Sync user history periodically if logged in
  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user?.id]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50 text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Dynamic Navbar */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenPricing={() => setIsPricingOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Multi-Tab Router */}
      <main className="flex-1">
        
        {activeTab === 'landing' && (
          <LandingPage
            onGetStarted={() => setIsLoginOpen(true)}
            onOpenPricing={() => setIsPricingOpen(true)}
            setActiveTab={setActiveTab}
            user={user}
          />
        )}

        {activeTab === 'converter' && (
          <ConverterView
            user={user}
            onRefreshStats={fetchStats}
            onOpenPricing={() => setIsPricingOpen(true)}
            setActiveTab={setActiveTab}
            setAiContextFile={setAiContextFile}
          />
        )}

        {activeTab === 'pdf-tools' && (
          <PDFToolsView
            user={user}
            onRefreshStats={fetchStats}
            onOpenPricing={() => setIsPricingOpen(true)}
          />
        )}

        {activeTab === 'ai-assistant' && (
          <AIAssistantView
            user={user}
            aiContextFile={aiContextFile}
            setAiContextFile={setAiContextFile}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            user={user}
            history={history}
            onRefreshHistory={() => fetchHistory()}
            onRefreshStats={fetchStats}
            onOpenPricing={() => setIsPricingOpen(true)}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'admin' && user?.plan === 'admin' && (
          <AdminPanel user={user} />
        )}

      </main>

      {/* Compliance / Info Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Utility Overlays & Dialogs */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        user={user}
        onUpgradeSuccess={handleUpgradeSuccess}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        user={user}
        onClearLocalCache={handleClearLocalCache}
      />

      <ChangePasswordModal
        isOpen={!!(user && user.mustChangePassword)}
        user={user}
        token={token}
        onSuccess={(updatedUser) => {
          setUser(updatedUser);
        }}
      />

    </div>
  );
}
