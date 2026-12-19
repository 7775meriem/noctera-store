import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  db,
  DEFAULT_TELEGRAM_HANDLE,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import { generateDocId, isValidHttpUrl, slugify } from './format';
import { LIMITS } from '../types/store';

export interface CategoryInput {
  id?: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  descriptionEn: string;
  descriptionAr: string;
  sortOrder: number;
}

export interface ProductInput {
  id?: string;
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
}

export interface StoreSettingsInput {
  telegramHandle: string;
  heroTitleEn: string;
  heroTitleAr: string;
  heroSubtitleEn: string;
  heroSubtitleAr: string;
  aboutLeadEn: string;
  aboutLeadAr: string;
}

function clampString(val: string, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeSafeFileName(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  return base || 'file';
}

export async function uploadCoverImage(
  file: File,
  onProgress?: (pct: number) => void
): Promise<{ url: string; storagePath: string }> {
  const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : '.jpg';
  const safePath = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const storageRef = ref(storage, safePath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
    });
    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, storagePath: safePath });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function uploadBookPdf(
  file: File,
  onProgress?: (pct: number) => void
): Promise<{ url: string; storagePath: string; fileName: string }> {
  const cleanName = sanitizeSafeFileName(file.name);
  const safePath = `pdfs/${Date.now()}-${cleanName}`;
  const storageRef = ref(storage, safePath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: 'application/pdf',
    });
    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            url,
            storagePath: safePath,
            fileName: clampString(file.name, LIMITS.fileNameMax),
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteStorageAsset(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore missing/already-removed storage objects cleanly
  }
}

export async function saveCategory(input: CategoryInput, uid: string): Promise<string> {
  const nameEn = clampString(input.nameEn, LIMITS.categoryNameMax);
  const nameAr = clampString(input.nameAr, LIMITS.categoryNameMax);
  if (!nameEn && !nameAr) {
    throw new Error('Category name is required in English or Arabic.');
  }

  const rawSlug = input.slug?.trim() || nameEn || nameAr;
  const slug = slugify(rawSlug);
  const sortOrder = Math.min(9999, Math.max(0, Math.round(Number(input.sortOrder) || 0)));
  const descriptionEn = clampString(input.descriptionEn, LIMITS.categoryDescMax);
  const descriptionAr = clampString(input.descriptionAr, LIMITS.categoryDescMax);

  const isUpdate = Boolean(input.id);
  const id = input.id && LIMITS.idPattern.test(input.id) ? input.id : generateDocId('cat');
  const path = `categories/${id}`;

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'categories', id), {
        nameEn,
        nameAr,
        slug,
        descriptionEn,
        descriptionAr,
        sortOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'categories', id), {
        nameEn,
        nameAr,
        slug,
        descriptionEn,
        descriptionAr,
        sortOrder,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProduct(input: ProductInput, uid: string): Promise<string> {
  const titleEn = clampString(input.titleEn, LIMITS.titleMax);
  const titleAr = clampString(input.titleAr, LIMITS.titleMax);
  if (!titleEn && !titleAr) {
    throw new Error('Book title is required in English or Arabic.');
  }
  if (!input.categoryId || !LIMITS.idPattern.test(input.categoryId)) {
    throw new Error('Please select a valid category.');
  }

  const coverUrl = clampString(input.coverUrl, LIMITS.urlMax);
  const pdfUrl = clampString(input.pdfUrl, LIMITS.urlMax);
  if (!isValidHttpUrl(coverUrl)) {
    throw new Error('Cover URL must start with https:// or http://');
  }
  if (!isValidHttpUrl(pdfUrl)) {
    throw new Error('PDF URL must start with https:// or http://');
  }

  const priceIqd = Math.min(LIMITS.priceMax, Math.max(0, Math.round(Number(input.priceIqd) || 0)));
  const pages = Math.min(LIMITS.pagesMax, Math.max(0, Math.round(Number(input.pages) || 0)));

  const payload = {
    titleEn,
    titleAr,
    author: clampString(input.author, LIMITS.authorMax),
    shortDescriptionEn: clampString(input.shortDescriptionEn, LIMITS.shortDescMax),
    shortDescriptionAr: clampString(input.shortDescriptionAr, LIMITS.shortDescMax),
    descriptionEn: clampString(input.descriptionEn, LIMITS.descMax),
    descriptionAr: clampString(input.descriptionAr, LIMITS.descMax),
    categoryId: input.categoryId,
    priceIqd,
    coverUrl,
    coverStoragePath: clampString(input.coverStoragePath, LIMITS.storagePathMax),
    pdfUrl,
    pdfStoragePath: clampString(input.pdfStoragePath, LIMITS.storagePathMax),
    pdfFileName: clampString(input.pdfFileName, LIMITS.fileNameMax),
    pages,
    format: clampString(input.format, LIMITS.formatMax),
    languageLabel: clampString(input.languageLabel, LIMITS.languageLabelMax),
    isFeatured: Boolean(input.isFeatured),
    isPublished: Boolean(input.isPublished),
  };

  const isUpdate = Boolean(input.id);
  const id = input.id && LIMITS.idPattern.test(input.id) ? input.id : generateDocId('book');
  const path = `products/${id}`;

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'products', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'products', id), {
        ...payload,
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleProductField(
  id: string,
  field: 'isPublished' | 'isFeatured',
  value: boolean
): Promise<void> {
  const path = `products/${id}`;
  try {
    await updateDoc(doc(db, 'products', id), {
      [field]: value,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeProduct(
  id: string,
  coverStoragePath?: string,
  pdfStoragePath?: string
): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
    if (coverStoragePath) await deleteStorageAsset(coverStoragePath);
    if (pdfStoragePath) await deleteStorageAsset(pdfStoragePath);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStoreSettings(
  input: StoreSettingsInput,
  exists: boolean
): Promise<void> {
  const telegramHandle = (input.telegramHandle || DEFAULT_TELEGRAM_HANDLE)
    .replace(/^@/, '')
    .trim()
    .slice(0, 64);
  if (!LIMITS.telegramPattern.test(telegramHandle)) {
    throw new Error('Telegram handle may only contain letters, numbers, and underscores.');
  }

  const payload = {
    telegramHandle,
    heroTitleEn: clampString(input.heroTitleEn, LIMITS.heroTitleMax) || 'Discover Your Next Obsession.',
    heroTitleAr: clampString(input.heroTitleAr, LIMITS.heroTitleMax) || 'اكتشف عالم نوكتيرا.',
    heroSubtitleEn: clampString(input.heroSubtitleEn, LIMITS.heroSubtitleMax),
    heroSubtitleAr: clampString(input.heroSubtitleAr, LIMITS.heroSubtitleMax),
    aboutLeadEn: clampString(input.aboutLeadEn, LIMITS.aboutLeadMax),
    aboutLeadAr: clampString(input.aboutLeadAr, LIMITS.aboutLeadMax),
    updatedAt: serverTimestamp(),
  };

  try {
    if (exists) {
      await updateDoc(doc(db, 'settings', 'store'), payload);
    } else {
      await setDoc(doc(db, 'settings', 'store'), payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      exists ? OperationType.UPDATE : OperationType.CREATE,
      'settings/store'
    );
  }
}
