import type { Category, Lang, Product } from '../types/store';
import { DEFAULT_TELEGRAM_HANDLE } from './firebase';

export function formatIqd(amount: number, lang: Lang): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = new Intl.NumberFormat('en-US').format(safeAmount);
  return lang === 'ar' ? `${formatted} د.ع` : `${formatted} د.ع · IQD`;
}

export function formatIqdCompact(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${new Intl.NumberFormat('en-US').format(safeAmount)} د.ع`;
}

export function getProductTitle(product: Pick<Product, 'titleEn' | 'titleAr'>, lang: Lang): string {
  if (lang === 'ar') return product.titleAr || product.titleEn || '';
  return product.titleEn || product.titleAr || '';
}

export function getProductShortDesc(
  product: Pick<Product, 'shortDescriptionEn' | 'shortDescriptionAr' | 'descriptionEn' | 'descriptionAr'>,
  lang: Lang
): string {
  if (lang === 'ar') {
    return (
      product.shortDescriptionAr ||
      product.shortDescriptionEn ||
      product.descriptionAr?.slice(0, 140) ||
      product.descriptionEn?.slice(0, 140) ||
      ''
    );
  }
  return (
    product.shortDescriptionEn ||
    product.shortDescriptionAr ||
    product.descriptionEn?.slice(0, 140) ||
    product.descriptionAr?.slice(0, 140) ||
    ''
  );
}

export function getProductFullDesc(
  product: Pick<Product, 'descriptionEn' | 'descriptionAr' | 'shortDescriptionEn' | 'shortDescriptionAr'>,
  lang: Lang
): string {
  if (lang === 'ar') {
    return (
      product.descriptionAr ||
      product.descriptionEn ||
      product.shortDescriptionAr ||
      product.shortDescriptionEn ||
      ''
    );
  }
  return (
    product.descriptionEn ||
    product.descriptionAr ||
    product.shortDescriptionEn ||
    product.shortDescriptionAr ||
    ''
  );
}

export function getCategoryName(category: Pick<Category, 'nameEn' | 'nameAr'> | undefined, lang: Lang): string {
  if (!category) return '';
  if (lang === 'ar') return category.nameAr || category.nameEn || '';
  return category.nameEn || category.nameAr || '';
}

export function getCategoryDesc(
  category: Pick<Category, 'descriptionEn' | 'descriptionAr'>,
  lang: Lang
): string {
  if (lang === 'ar') return category.descriptionAr || category.descriptionEn || '';
  return category.descriptionEn || category.descriptionAr || '';
}

export function buildTelegramProductUrl(
  product: Product,
  lang: Lang,
  handle: string = DEFAULT_TELEGRAM_HANDLE
): string {
  const cleanHandle = (handle || DEFAULT_TELEGRAM_HANDLE).replace(/^@/, '').trim();
  const title = getProductTitle(product, lang);
  const price = formatIqdCompact(product.priceIqd);
  const message =
    lang === 'ar'
      ? `مرحباً نوكتيرا، أرغب بطلب الكتاب التالي:\n• العنوان: ${title}\n• السعر: ${price}`
      : `Hello NOCTERA, I would like to order:\n• Title: ${title}\n• Price: ${price} (${new Intl.NumberFormat('en-US').format(Math.round(product.priceIqd))} IQD)`;
  return `https://t.me/${cleanHandle}?text=${encodeURIComponent(message)}`;
}

export function buildTelegramBagUrl(
  items: { product: Product; quantity: number }[],
  lang: Lang,
  handle: string = DEFAULT_TELEGRAM_HANDLE
): string {
  const cleanHandle = (handle || DEFAULT_TELEGRAM_HANDLE).replace(/^@/, '').trim();
  if (items.length === 0) return `https://t.me/${cleanHandle}`;

  const total = items.reduce((sum, item) => sum + item.product.priceIqd * item.quantity, 0);
  const lines = items.map(({ product, quantity }) => {
    const title = getProductTitle(product, lang);
    const lineTotal = formatIqdCompact(product.priceIqd * quantity);
    return `• ${title}${quantity > 1 ? ` × ${quantity}` : ''} — ${lineTotal}`;
  });

  const message =
    lang === 'ar'
      ? `مرحباً نوكتيرا، أرغب بطلب الكتب التالية:\n${lines.join('\n')}\n\nالمجموع الكلي: ${formatIqdCompact(total)}`
      : `Hello NOCTERA, I would like to order:\n${lines.join('\n')}\n\nTotal: ${formatIqdCompact(total)} (${new Intl.NumberFormat('en-US').format(Math.round(total))} IQD)`;

  return `https://t.me/${cleanHandle}?text=${encodeURIComponent(message)}`;
}

export function slugify(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (ascii.length >= 1) return ascii.slice(0, 72);
  return `cat-${Date.now().toString(36)}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}-${ts}-${rand}`;
}

export function isValidHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
