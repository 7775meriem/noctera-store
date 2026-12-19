import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Eye,
  FileText,
  Image as ImageIcon,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  formatIqd,
  getCategoryName,
  isValidHttpUrl,
} from '../../lib/format';
import {
  deleteStorageAsset,
  saveProduct,
  uploadBookPdf,
  uploadCoverImage,
} from '../../lib/storeService';
import type { Category, Product } from '../../types/store';

interface BookFormModalProps {
  initialProduct: Product | null;
  categories: Category[];
  uid: string;
  onClose: () => void;
  onSaved: () => void;
}

export function BookFormModal({
  initialProduct,
  categories,
  uid,
  onClose,
  onSaved,
}: BookFormModalProps) {
  const { lang, t, notify } = useStore();

  const [titleEn, setTitleEn] = useState(initialProduct?.titleEn || '');
  const [titleAr, setTitleAr] = useState(initialProduct?.titleAr || '');
  const [author, setAuthor] = useState(initialProduct?.author || '');
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || categories[0]?.id || ''
  );
  const [priceIqd, setPriceIqd] = useState(
    initialProduct ? String(initialProduct.priceIqd) : ''
  );
  const [shortDescriptionEn, setShortDescriptionEn] = useState(
    initialProduct?.shortDescriptionEn || ''
  );
  const [shortDescriptionAr, setShortDescriptionAr] = useState(
    initialProduct?.shortDescriptionAr || ''
  );
  const [descriptionEn, setDescriptionEn] = useState(
    initialProduct?.descriptionEn || ''
  );
  const [descriptionAr, setDescriptionAr] = useState(
    initialProduct?.descriptionAr || ''
  );
  const [format, setFormat] = useState(initialProduct?.format || 'PDF');
  const [pages, setPages] = useState(
    initialProduct && initialProduct.pages > 0 ? String(initialProduct.pages) : ''
  );
  const [languageLabel, setLanguageLabel] = useState(
    initialProduct?.languageLabel || ''
  );

  const [coverUrl, setCoverUrl] = useState(initialProduct?.coverUrl || '');
  const [coverStoragePath, setCoverStoragePath] = useState(
    initialProduct?.coverStoragePath || ''
  );
  const [pdfUrl, setPdfUrl] = useState(initialProduct?.pdfUrl || '');
  const [pdfStoragePath, setPdfStoragePath] = useState(
    initialProduct?.pdfStoragePath || ''
  );
  const [pdfFileName, setPdfFileName] = useState(
    initialProduct?.pdfFileName || ''
  );

  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? false
  );
  const [isPublished, setIsPublished] = useState(
    initialProduct?.isPublished ?? true
  );

  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [pdfProgress, setPdfProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setErrorMsg('');

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select an image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Cover image must be 10 MB or smaller.');
      return;
    }

    try {
      setCoverProgress(5);
      const uploaded = await uploadCoverImage(file, (pct) => setCoverProgress(pct));
      if (coverStoragePath && coverStoragePath !== initialProduct?.coverStoragePath) {
        await deleteStorageAsset(coverStoragePath);
      }
      setCoverUrl(uploaded.url);
      setCoverStoragePath(uploaded.storagePath);
      setCoverProgress(null);
    } catch (err) {
      setCoverProgress(null);
      setErrorMsg(
        err instanceof Error
          ? `Cover upload failed: ${err.message}. You can also paste an HTTPS image URL below.`
          : 'Cover upload failed. You can also paste an HTTPS image URL below.'
      );
    }
  };

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setErrorMsg('');

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('Please select a PDF file.');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setErrorMsg('PDF file must be 50 MB or smaller.');
      return;
    }

    try {
      setPdfProgress(5);
      const uploaded = await uploadBookPdf(file, (pct) => setPdfProgress(pct));
      if (pdfStoragePath && pdfStoragePath !== initialProduct?.pdfStoragePath) {
        await deleteStorageAsset(pdfStoragePath);
      }
      setPdfUrl(uploaded.url);
      setPdfStoragePath(uploaded.storagePath);
      setPdfFileName(uploaded.fileName);
      setPdfProgress(null);
    } catch (err) {
      setPdfProgress(null);
      setErrorMsg(
        err instanceof Error
          ? `PDF upload failed: ${err.message}. You can also paste an HTTPS PDF link below.`
          : 'PDF upload failed. You can also paste an HTTPS PDF link below.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!titleEn.trim() && !titleAr.trim()) {
      setErrorMsg('Enter a title in English or Arabic.');
      return;
    }
    if (!categoryId) {
      setErrorMsg(t.admin.needCategoryHint);
      return;
    }
    if (!isValidHttpUrl(coverUrl.trim())) {
      setErrorMsg('Cover URL must begin with https:// or http://.');
      return;
    }
    if (!isValidHttpUrl(pdfUrl.trim())) {
      setErrorMsg('PDF URL must begin with https:// or http://.');
      return;
    }

    setSaving(true);
    try {
      await saveProduct(
        {
          id: initialProduct?.id,
          titleEn,
          titleAr,
          author,
          shortDescriptionEn,
          shortDescriptionAr,
          descriptionEn,
          descriptionAr,
          categoryId,
          priceIqd: Number(priceIqd) || 0,
          coverUrl,
          coverStoragePath,
          pdfUrl,
          pdfStoragePath,
          pdfFileName,
          pages: Number(pages) || 0,
          format,
          languageLabel,
          isFeatured,
          isPublished,
        },
        uid
      );
      notify(t.admin.savedSuccess);
      onSaved();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save book.');
    } finally {
      setSaving(false);
    }
  };

  const previewTitle = (lang === 'ar' ? titleAr || titleEn : titleEn || titleAr) || '—';
  const previewShort =
    lang === 'ar'
      ? shortDescriptionAr || shortDescriptionEn
      : shortDescriptionEn || shortDescriptionAr;
  const previewDesc =
    lang === 'ar' ? descriptionAr || descriptionEn : descriptionEn || descriptionAr;
  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#100D0F]/82 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-[#191416] border border-[#F5EEE8]/15 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#F5EEE8]/10 flex items-center justify-between gap-4 shrink-0">
          <h2 className="font-editorial text-2xl md:text-3xl text-[#F5EEE8]">
            {initialProduct ? t.admin.actions.editBook : t.admin.actions.addBook}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#F5EEE8]/20 hover:border-[#9B1235] text-xs text-[#F5EEE8] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.admin.actions.preview}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-10 h-10 flex items-center justify-center text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {showPreview ? (
            <div className="space-y-6">
              <p className="text-xs text-[#C9B8AB] border-b border-[#F5EEE8]/10 pb-3">
                {t.admin.previewNote}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-5 bg-[#100D0F] border border-[#F5EEE8]/10 p-6 flex items-center justify-center aspect-[3/4]">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={previewTitle}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <span className="text-xs text-[#C9B8AB]/60">
                      {t.product.noCoverLabel}
                    </span>
                  )}
                </div>
                <div className="md:col-span-7 space-y-4">
                  {selectedCategory && (
                    <p className="text-xs tracking-[0.16em] text-[#C9B8AB]">
                      {getCategoryName(selectedCategory, lang)}
                    </p>
                  )}
                  <h3 className="font-editorial text-4xl text-[#F5EEE8]">
                    {previewTitle}
                  </h3>
                  {author && <p className="text-sm text-[#C9B8AB]">{author}</p>}
                  <p className="font-editorial text-3xl text-[#F5EEE8] tabular-nums pt-2">
                    {formatIqd(Number(priceIqd) || 0, lang)}
                  </p>
                  {previewShort && (
                    <p className="text-sm text-[#C9B8AB] leading-relaxed">
                      {previewShort}
                    </p>
                  )}
                  {previewDesc && (
                    <p className="text-sm text-[#F5EEE8]/85 leading-relaxed whitespace-pre-line pt-2 border-t border-[#F5EEE8]/10">
                      {previewDesc}
                    </p>
                  )}
                  <div className="pt-4">
                    <span className="inline-flex items-center gap-2 px-6 py-3 bg-[#720D27] text-sm text-[#F5EEE8]">
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t.product.orderTelegram}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form id="noctera-book-form" onSubmit={handleSubmit} className="space-y-8">
              {errorMsg && (
                <div className="p-4 border border-[#9B1235] bg-[#4A0718]/50 text-sm text-[#F5EEE8]">
                  {errorMsg}
                </div>
              )}

              {/* Cover upload section */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-[#F5EEE8]">
                  {t.admin.form.coverLabel}
                </label>
                <p className="text-xs text-[#C9B8AB]">{t.admin.form.coverHint}</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                  <div className="sm:col-span-4 aspect-[3/4] bg-[#100D0F] border border-[#F5EEE8]/12 p-3 flex items-center justify-center overflow-hidden">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt="Cover preview"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full w-auto h-auto object-contain"
                      />
                    ) : (
                      <div className="text-center space-y-2 text-[#C9B8AB]/50">
                        <ImageIcon className="w-7 h-7 mx-auto" aria-hidden="true" />
                        <span className="block text-xs">{t.product.noCoverLabel}</span>
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-8 space-y-4">
                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#720D27] hover:bg-[#9B1235] text-xs font-medium text-[#F5EEE8] transition-colors cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {coverUrl
                            ? t.admin.actions.replaceCover
                            : t.admin.actions.uploadCover}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleCoverUpload}
                          className="sr-only"
                        />
                      </label>
                      {coverUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setCoverUrl('');
                            setCoverStoragePath('');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#F5EEE8]/20 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.admin.actions.removeCover}</span>
                        </button>
                      )}
                    </div>
                    {coverProgress !== null && (
                      <div className="space-y-1">
                        <div className="h-1 bg-[#100D0F] overflow-hidden">
                          <div
                            className="h-full bg-[#9B1235] transition-all"
                            style={{ width: `${coverProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-[#C9B8AB] tabular-nums">
                          {coverProgress}%
                        </p>
                      </div>
                    )}
                    <input
                      type="url"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder={t.admin.form.coverUrlFallback}
                      className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-xs text-[#F5EEE8] placeholder:text-[#C9B8AB]/45"
                    />
                  </div>
                </div>
              </div>

              {/* Titles & Basic info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.titleEn}</span>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    dir="ltr"
                    maxLength={180}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.titleAr}</span>
                  <input
                    type="text"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    dir="rtl"
                    maxLength={180}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.author}</span>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    maxLength={160}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.category}</span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  >
                    {categories.length === 0 && (
                      <option value="">{t.admin.needCategoryHint}</option>
                    )}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getCategoryName(cat, lang)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.priceIqd}</span>
                  <input
                    type="number"
                    min="0"
                    max="100000000"
                    step="250"
                    value={priceIqd}
                    onChange={(e) => setPriceIqd(e.target.value)}
                    placeholder="15000"
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8] tabular-nums"
                  />
                </label>

                <div className="grid grid-cols-3 gap-3">
                  <label className="space-y-1.5 block">
                    <span className="text-xs text-[#C9B8AB]">{t.admin.form.format}</span>
                    <input
                      type="text"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      maxLength={80}
                      className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-2.5 text-xs text-[#F5EEE8]"
                    />
                  </label>
                  <label className="space-y-1.5 block">
                    <span className="text-xs text-[#C9B8AB]">{t.admin.form.pages}</span>
                    <input
                      type="number"
                      min="0"
                      max="20000"
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-2.5 text-xs text-[#F5EEE8] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1.5 block">
                    <span className="text-xs text-[#C9B8AB]">
                      {t.admin.form.languageLabel}
                    </span>
                    <input
                      type="text"
                      value={languageLabel}
                      onChange={(e) => setLanguageLabel(e.target.value)}
                      maxLength={60}
                      className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-2.5 text-xs text-[#F5EEE8]"
                    />
                  </label>
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">
                    {t.admin.form.shortDescEn}
                  </span>
                  <textarea
                    value={shortDescriptionEn}
                    onChange={(e) => setShortDescriptionEn(e.target.value)}
                    dir="ltr"
                    rows={2}
                    maxLength={320}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">
                    {t.admin.form.shortDescAr}
                  </span>
                  <textarea
                    value={shortDescriptionAr}
                    onChange={(e) => setShortDescriptionAr(e.target.value)}
                    dir="rtl"
                    rows={2}
                    maxLength={320}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.descEn}</span>
                  <textarea
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    dir="ltr"
                    rows={4}
                    maxLength={5000}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.descAr}</span>
                  <textarea
                    value={descriptionAr}
                    onChange={(e) => setDescriptionAr(e.target.value)}
                    dir="rtl"
                    rows={4}
                    maxLength={5000}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                  />
                </label>
              </div>

              {/* Optional PDF management */}
              <div className="space-y-3 pt-4 border-t border-[#F5EEE8]/10">
                <label className="block text-sm font-medium text-[#F5EEE8]">
                  {t.admin.form.pdfLabel}
                </label>
                <p className="text-xs text-[#C9B8AB]">{t.admin.form.pdfHint}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#F5EEE8]/25 hover:border-[#9B1235] text-xs text-[#F5EEE8] transition-colors cursor-pointer">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pdfUrl ? t.admin.actions.replacePdf : t.admin.actions.uploadPdf}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handlePdfUpload}
                      className="sr-only"
                    />
                  </label>
                  {pdfFileName && (
                    <span className="text-xs text-[#C9B8AB] truncate max-w-xs">
                      {pdfFileName}
                    </span>
                  )}
                  {pdfUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPdfUrl('');
                        setPdfStoragePath('');
                        setPdfFileName('');
                      }}
                      className="text-xs text-[#C9B8AB] hover:text-[#9B1235] cursor-pointer"
                    >
                      {t.admin.actions.removePdf}
                    </button>
                  )}
                </div>
                {pdfProgress !== null && (
                  <p className="text-xs text-[#C9B8AB] tabular-nums">
                    Uploading PDF… {pdfProgress}%
                  </p>
                )}
                <input
                  type="url"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder={t.admin.form.pdfUrlFallback}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-xs text-[#F5EEE8] placeholder:text-[#C9B8AB]/45"
                />
              </div>

              {/* Visibility & Featured toggles */}
              <div className="flex flex-wrap gap-8 pt-4 border-t border-[#F5EEE8]/10">
                <label className="inline-flex items-center gap-3 text-sm text-[#F5EEE8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#720D27]"
                  />
                  <span>{t.admin.form.publishedToggle}</span>
                </label>
                <label className="inline-flex items-center gap-3 text-sm text-[#F5EEE8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#720D27]"
                  />
                  <span>{t.admin.form.featuredToggle}</span>
                </label>
              </div>
            </form>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[#F5EEE8]/10 bg-[#100D0F]/60 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 border border-[#F5EEE8]/20 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] transition-colors cursor-pointer"
          >
            {t.admin.actions.cancel}
          </button>
          <button
            type="submit"
            form="noctera-book-form"
            disabled={saving || categories.length === 0 || coverProgress !== null || pdfProgress !== null}
            onClick={(e) => {
              if (showPreview) {
                e.preventDefault();
                setShowPreview(false);
              }
            }}
            className="px-6 py-2.5 bg-[#720D27] hover:bg-[#9B1235] disabled:opacity-50 text-xs font-medium text-[#F5EEE8] transition-colors cursor-pointer"
          >
            {saving ? 'Saving…' : t.admin.actions.saveBook}
          </button>
        </div>
      </div>
    </div>
  );
}
