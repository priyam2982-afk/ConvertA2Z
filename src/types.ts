/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'premium' | 'admin';
  createdAt: string;
  conversionsToday: number;
  totalConversions: number;
  storageUsed: number; // in bytes
  hasChangedPassword?: boolean;
  mustChangePassword?: boolean;
}

export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  base64Data?: string; // used for quick access/preview
  uploadedAt: string;
}

export interface ConversionJob {
  id: string;
  userId: string;
  sourceFile: FileMetadata;
  targetFormat: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0 to 100
  convertedFile?: FileMetadata;
  error?: string;
  createdAt: string;
  isFavorite?: boolean;
}

export interface SystemSettings {
  maxUploadSizeFree: number; // in MB (default 50)
  maxUploadSizePremium: number; // in MB (default 5000)
  maxConversionsFreePerDay: number; // default 10
  autoDeleteDurationHours: number; // default 24
}

export interface SystemStats {
  totalUsers: number;
  totalConversions: number;
  totalStorageUsed: number; // bytes
  failedConversions: number;
  successRate: number; // percentage
}

export interface PlanConfig {
  id: 'free' | 'premium';
  name: string;
  price: string;
  maxSizeMB: number;
  conversionsPerDay: number;
  features: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
