/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { BrainCircuit, MessageSquare, BookOpen, Languages, Sparkles, Upload, Send, RefreshCw, FileText, Download, CheckCircle, AlertCircle, HelpCircle } from 'lucide-react';
import { User, ChatMessage } from '../types';

interface AIAssistantViewProps {
  user: User | null;
  aiContextFile: any;
  setAiContextFile: (file: any) => void;
}

type AIFeature = 'chat' | 'summarize' | 'translate' | 'ocr' | 'generate';

export default function AIAssistantView({ user, aiContextFile, setAiContextFile }: AIAssistantViewProps) {
  const [activeFeature, setActiveFeature] = useState<AIFeature>('chat');
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Chat States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // 2. Summary States
  const [summaryFormat, setSummaryFormat] = useState('comprehensive');
  const [summaryResult, setSummaryResult] = useState<string | null>(null);

  // 3. Translation States
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [translationResult, setTranslationResult] = useState<string | null>(null);

  // 4. OCR States
  const [ocrResult, setOcrResult] = useState<string | null>(null);

  // 5. AI Document Generator States
  const [generatePrompt, setGeneratePrompt] = useState('Write a professional freelance software developer service agreement with payment milestones.');
  const [generateType, setGenerateType] = useState('contract');
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [generatedFileUrl, setGeneratedFileUrl] = useState<string | null>(null);

  // Sync contextual files from previous actions (e.g. from Converter)
  useEffect(() => {
    if (aiContextFile) {
      setSelectedFile(aiContextFile);
      setChatMessages([
        {
          id: 'system',
          role: 'model',
          content: `Hi! I've loaded "${aiContextFile.name}". I'm ready to help you analyze this document. What would you like to know?`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
      setSummaryResult(null);
      setTranslationResult(null);
      setOcrResult(null);
    }
  }, [aiContextFile]);

  // Scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const f = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || result;
      
      const fileData = {
        name: f.name,
        base64,
        mimeType: f.type || (f.name.endsWith('.pdf') ? 'application/pdf' : 'image/png')
      };

      setSelectedFile(fileData);
      setAiContextFile(fileData);

      // Reset features result
      setChatMessages([
        {
          id: 'system',
          role: 'model',
          content: `Successfully loaded "${f.name}". I've initialized my document reading models. Ask me anything!`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
      setSummaryResult(null);
      setTranslationResult(null);
      setOcrResult(null);
    };
    reader.readAsDataURL(f);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setAiContextFile(null);
    setChatMessages([]);
    setSummaryResult(null);
    setTranslationResult(null);
    setOcrResult(null);
  };

  // 1. Submit Chat Message
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !selectedFile || isProcessing) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
          message: userMsg.content,
          history: chatMessages.filter(m => m.id !== 'system')
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to analyze document.');
      }

      const result = await response.json();
      setChatMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'model',
          content: result.text || 'I analyzed the document but did not produce a response.',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Perform Summarization
  const executeSummarize = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setSummaryResult(null);

    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
          format: summaryFormat
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to summarize document.');
      }

      const result = await response.json();
      setSummaryResult(result.text);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Perform Translation
  const executeTranslation = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setTranslationResult(null);

    try {
      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
          targetLanguage
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to translate document.');
      }

      const result = await response.json();
      setTranslationResult(result.text);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. Perform OCR
  const executeOcr = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setOcrResult(null);

    try {
      const response = await fetch('/api/ai/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to perform OCR.');
      }

      const result = await response.json();
      setOcrResult(result.text);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 5. Generate PDF from AI Prompts
  const executeDocGeneration = async () => {
    if (!generatePrompt.trim()) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setGeneratedDraft(null);
    setGeneratedFileUrl(null);

    try {
      const response = await fetch('/api/ai/generate-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: generatePrompt,
          documentType: generateType
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate document.');
      }

      const result = await response.json();
      setGeneratedDraft(result.text);
      setGeneratedFileUrl(result.fileUrl);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">AI Document Intelligence</h1>
        <p className="text-sm text-slate-500 mt-1">
          Chat with PDFs, translate languages, run scanned OCR text extracts, and generate complete drafts using Gemini.
        </p>
      </div>

      {/* Feature Navigation Tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto space-x-1 font-sans text-sm font-medium">
        {[
          { id: 'chat', label: 'Chat with Document', icon: MessageSquare },
          { id: 'summarize', label: 'Summarize Document', icon: BookOpen },
          { id: 'translate', label: 'Translate Document', icon: Languages },
          { id: 'ocr', label: 'AI OCR (Image to Text)', icon: Sparkles },
          { id: 'generate', label: 'AI Document Builder', icon: BrainCircuit }
        ].map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.id}
              id={`tab-ai-suite-${f.id}`}
              onClick={() => {
                setActiveFeature(f.id as AIFeature);
                setErrorMessage(null);
              }}
              className={`flex items-center space-x-2 px-4 py-2.5 border-b-2 transition-colors shrink-0 ${
                activeFeature === f.id
                  ? 'border-indigo-600 text-indigo-700 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Document Context Column (Not needed for 'generate' mode) */}
        {activeFeature !== 'generate' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
            <h3 className="text-xs font-bold text-slate-900 mb-4 uppercase tracking-wider">Active Document Context</h3>

            {selectedFile ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                      DOC
                    </div>
                    <div className="truncate min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate" title={selectedFile.name}>
                        {selectedFile.name}
                      </h4>
                      <span className="text-[9px] text-slate-400 font-mono">Ready for AI processing</span>
                    </div>
                  </div>
                  <button
                    id="btn-remove-ai-context"
                    onClick={removeFile}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700"
                  >
                    Change
                  </button>
                </div>

                <div className="rounded-xl bg-indigo-50/40 p-4 border border-indigo-100 text-xs text-indigo-950">
                  <p className="font-semibold mb-1">Model: Gemini 3.5 Flash</p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    This document is loaded as active input. Our models can parse, index, search, and extract context from its contents in real-time.
                  </p>
                </div>
              </div>
            ) : (
              <div
                id="ai-drop-area"
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-8 text-center cursor-pointer bg-slate-50/50 hover:bg-slate-50/80 transition-colors"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="application/pdf,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <h4 className="text-xs font-bold text-slate-700">Load PDF or Image</h4>
                <p className="text-[10px] text-slate-400 mt-1">Required to initialize conversational intelligence</p>
              </div>
            )}
          </div>
        )}

        {/* Workspace Feature Column */}
        <div className={`${activeFeature === 'generate' ? 'lg:col-span-3' : 'lg:col-span-2'} rounded-2xl border border-slate-200 bg-white p-6 shadow-sm min-h-[400px] flex flex-col justify-between`}>
          
          {/* 1. CHAT WITH DOCUMENT WORKSPACE */}
          {activeFeature === 'chat' && (
            <div className="flex flex-col h-[450px] justify-between">
              {/* Chat Message Logs */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4 border-b border-slate-100">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No active conversation. Load a document above to begin chatting!</p>
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${
                          msg.role === 'user'
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-slate-50 text-slate-800 rounded-bl-none border border-slate-100'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <span className="block text-[9px] mt-1.5 opacity-60 text-right font-mono">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-slate-50 text-slate-500 rounded-2xl p-3 border border-slate-100 flex items-center space-x-2 text-xs">
                      <RefreshCw className="h-3 w-3 animate-spin text-indigo-600" />
                      <span>Gemini is reading document context...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={sendChatMessage} className="mt-4 flex items-center space-x-2">
                <input
                  id="chat-input-message"
                  type="text"
                  placeholder={selectedFile ? "Ask a question about the document..." : "Please load a document context first"}
                  disabled={!selectedFile || isProcessing}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                />
                <button
                  id="btn-chat-send"
                  type="submit"
                  disabled={!selectedFile || !inputMessage.trim() || isProcessing}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white p-2.5 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* 2. SUMMARIZATION WORKSPACE */}
          {activeFeature === 'summarize' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Brief Style Format</label>
                  <select
                    id="summarize-format-select"
                    value={summaryFormat}
                    onChange={(e) => setSummaryFormat(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="comprehensive">Comprehensive Study Brief</option>
                    <option value="bullet-points">Executive Highlights (Bullet points)</option>
                    <option value="one-paragraph">Short Abstract (One paragraph)</option>
                  </select>
                </div>
                <button
                  id="btn-execute-summarize"
                  onClick={executeSummarize}
                  disabled={!selectedFile || isProcessing}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2 text-xs font-bold shadow-sm h-fit self-end flex items-center space-x-1.5 cursor-pointer"
                >
                  {isProcessing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <BookOpen className="h-3.5 w-3.5" />}
                  <span>Generate Summary</span>
                </button>
              </div>

              {summaryResult && (
                <div className="rounded-2xl border border-indigo-100 bg-slate-50 p-5 mt-6 max-h-[350px] overflow-y-auto">
                  <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center space-x-1">
                    <Sparkles className="h-3.5 w-3.5 text-violet-500 animate-pulse" />
                    <span>AI Generated Brief Draft</span>
                  </h4>
                  <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap prose prose-sm font-sans">
                    {summaryResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. TRANSLATION WORKSPACE */}
          {activeFeature === 'translate' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Target Language</label>
                  <select
                    id="translate-lang-select"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="Spanish">Spanish (Español)</option>
                    <option value="French">French (Français)</option>
                    <option value="German">German (Deutsch)</option>
                    <option value="Japanese">Japanese (日本語)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="Portuguese">Portuguese (Português)</option>
                    <option value="Italian">Italian (Italiano)</option>
                  </select>
                </div>
                <button
                  id="btn-execute-translate"
                  onClick={executeTranslation}
                  disabled={!selectedFile || isProcessing}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2 text-xs font-bold shadow-sm h-fit self-end flex items-center space-x-1.5 cursor-pointer"
                >
                  {isProcessing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
                  <span>Translate Document</span>
                </button>
              </div>

              {translationResult && (
                <div className="rounded-2xl border border-indigo-100 bg-slate-50 p-5 mt-6 max-h-[350px] overflow-y-auto">
                  <h4 className="text-xs font-bold text-slate-900 mb-3">Translated Output ({targetLanguage})</h4>
                  <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                    {translationResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. AI OCR WORKSPACE */}
          {activeFeature === 'ocr' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">Scan layout structure and extract all alphanumeric characters with high precision.</p>
                <button
                  id="btn-execute-ocr"
                  onClick={executeOcr}
                  disabled={!selectedFile || isProcessing}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2.5 text-xs font-bold shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  {isProcessing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Run Optical OCR Scan</span>
                </button>
              </div>

              {ocrResult && (
                <div className="rounded-2xl border border-slate-200 p-5 max-h-[350px] overflow-y-auto">
                  <h4 className="text-xs font-bold text-slate-900 mb-3">Extracted Text Content</h4>
                  <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-mono bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {ocrResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. AI DOCUMENT BUILDER (NO CONTEXT NEEDED) */}
          {activeFeature === 'generate' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">What would you like to draft?</label>
                  <input
                    id="generate-prompt-input"
                    type="text"
                    value={generatePrompt}
                    onChange={(e) => setGeneratePrompt(e.target.value)}
                    placeholder="Describe the agreement, contract, or invoice content..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Document Type</label>
                  <select
                    id="generate-type-select"
                    value={generateType}
                    onChange={(e) => setGenerateType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="contract">Legal Contract</option>
                    <option value="invoice">invoice Invoice Billing</option>
                    <option value="report">Business Summary Report</option>
                    <option value="cover-letter">Cover Letter / Resume</option>
                  </select>
                </div>
              </div>

              <button
                id="btn-execute-generate"
                onClick={executeDocGeneration}
                disabled={isProcessing || !generatePrompt.trim()}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 text-sm font-semibold shadow-md transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Gemini is compiling high-fidelity text layouts...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Draft & Formatted PDF</span>
                  </>
                )}
              </button>

              {generatedDraft && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 border-t border-slate-100 pt-6">
                  {/* Draft Preview */}
                  <div className="rounded-2xl border border-slate-200 p-5 h-80 overflow-y-auto">
                    <h4 className="text-xs font-bold text-slate-900 mb-2">Draft Copy Preview</h4>
                    <p className="text-[10px] text-slate-400 mb-4">You can copy or inspect this raw draft.</p>
                    <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap prose prose-sm font-sans bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {generatedDraft}
                    </div>
                  </div>

                  {/* Compiling Output */}
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/20 p-5 flex flex-col justify-between h-80">
                    <div>
                      <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shadow-sm mb-4">
                        PDF
                      </div>
                      <h4 className="text-sm font-bold text-indigo-950">Draft Successfully Rendered to PDF!</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-2">
                        We have automatically generated a multi-page styled PDF document based on the AI draft, including customized spacing, typography scales, and headers.
                      </p>
                    </div>

                    {generatedFileUrl && (
                      <a
                        id="btn-download-ai-generated"
                        href={generatedFileUrl}
                        download
                        className="flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 text-xs font-bold shadow-md transition-all cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download Rendered PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-700 flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
