import type { Timestamp } from 'firebase/firestore';

export type Lang = 'en' | 'ar';

export interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  descriptionEn: string;
  descriptionAr: string;
  sortOrder: number;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Product {
  id: string;
  titleEn: string;
  titleAr: string;
  author: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: string;
  priceIqd: number;
  coverUrl: string;
  coverStoragePath: string;
  pdfUrl: string;
  pdfStoragePath: string;
  pdfFileName: string;
  pages: number;
  format: string;
  languageLabel: string;
  isFeatured: boolean;
  isPublished: boolean;
  ownerUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StoreSettings {
  telegramHandle: string;
  heroTitleEn: string;
  heroTitleAr: string;
  heroSubtitleEn: string;
  heroSubtitleAr: string;
  aboutLeadEn: string;
  aboutLeadAr: string;
  updatedAt: Timestamp | null;
}

export interface BagItem {
  productId: string;
  quantity: number;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  slugPattern: /^[a-z0-9-]+$/,
  telegramPattern: /^[a-zA-Z0-9_]+$/,
  categoryNameMax: 80,
  categoryDescMax: 400,
  titleMax: 180,
  authorMax: 160,
  shortDescMax: 320,
  descMax: 5000,
  urlMax: 1500,
  storagePathMax: 500,
  fileNameMax: 200,
  formatMax: 80,
  languageLabelMax: 60,
  priceMax: 100000000,
  pagesMax: 20000,
  heroTitleMax: 160,
  heroSubtitleMax: 320,
  aboutLeadMax: 1500,
} as const;
