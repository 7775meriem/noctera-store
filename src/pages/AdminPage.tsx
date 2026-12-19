import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { BookFormModal } from '../components/admin/BookFormModal';
import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS } from '../lib/assets';
import { auth, DEFAULT_TELEGRAM_HANDLE, googleProvider } from '../lib/firebase';
import { formatIqdCompact, getCategoryName, getProductTitle } from '../lib/format';
import {
  removeCategory,
  removeProduct,
  saveCategory,
  saveStoreSettings,
  toggleProductField,
} from '../lib/storeService';
import type { Category, Product } from '../types/store';

type AdminTab = 'products' | 'categories' | 'settings';

export function AdminPage() {
  const {
    lang,
    t,
    navigate,
    authReady,
    user,
    isAdmin,
    adminProducts,
    categories,
    settings,
    settingsExists,
    notify,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Book editor & delete state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Product | null>(null);
  const [deletingBook, setDeletingBook] = useState<Product | null>(null);

  // Category editor state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameAr, setCatNameAr] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDescEn, setCatDescEn] = useState('');
  const [catDescAr, setCatDescAr] = useState('');
  const [catOrder, setCatOrder] = useState('0');
  const [catSaving, setCatSaving] = useState(false);
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);

  // Store settings form
  const [telegramInput, setTelegramInput] = useState(DEFAULT_TELEGRAM_HANDLE);
  const [heroTitleEn, setHeroTitleEn] = useState('Discover Your Next Obsession.');
  const [heroTitleAr, setHeroTitleAr] = useState('اكتشف عالم نوكتيرا.');
  const [heroSubtitleEn, setHeroSubtitleEn] = useState(
    'Explore a curated collection of digital books and inspiring reads.'
  );
  const [heroSubtitleAr, setHeroSubtitleAr] = useState(
    'استكشف مجموعة منتقاة من الكتب الرقمية والقراءات الملهمة.'
  );
  const [aboutLeadEn, setAboutLeadEn] = useState('');
  const [aboutLeadAr, setAboutLeadAr] = useState('');
  const [settingsSaving, setSettingsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setTelegramInput(settings.telegramHandle || DEFAULT_TELEGRAM_HANDLE);
      setHeroTitleEn(settings.heroTitleEn || 'Discover Your Next Obsession.');
      setHeroTitleAr(settings.heroTitleAr || 'اكتشف عالم نوكتيرا.');
      setHeroSubtitleEn(settings.heroSubtitleEn || '');
      setHeroSubtitleAr(settings.heroSubtitleAr || '');
      setAboutLeadEn(settings.aboutLeadEn || '');
      setAboutLeadAr(settings.aboutLeadAr || '');
    }
  }, [settings]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete sign-in.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Email/password sign-in failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const resetCatForm = () => {
    setEditingCat(null);
    setCatNameEn('');
    setCatNameAr('');
    setCatSlug('');
    setCatDescEn('');
    setCatDescAr('');
    setCatOrder(String(categories.length));
  };

  const startEditCat = (cat: Category) => {
    setEditingCat(cat);
    setCatNameEn(cat.nameEn);
    setCatNameAr(cat.nameAr);
    setCatSlug(cat.slug);
    setCatDescEn(cat.descriptionEn);
    setCatDescAr(cat.descriptionAr);
    setCatOrder(String(cat.sortOrder));
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCatSaving(true);
    try {
      await saveCategory(
        {
          id: editingCat?.id,
          nameEn: catNameEn,
          nameAr: catNameAr,
          slug: catSlug,
          descriptionEn: catDescEn,
          descriptionAr: catDescAr,
          sortOrder: Number(catOrder) || 0,
        },
        user.uid
      );
      notify(t.admin.savedSuccess);
      resetCatForm();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deletingCat) return;
    const inUse = adminProducts.some((p) => p.categoryId === deletingCat.id);
    if (inUse) {
      notify(t.admin.catInUseError, 'error');
      setDeletingCat(null);
      return;
    }
    try {
      await removeCategory(deletingCat.id);
      notify(t.admin.deletedSuccess);
      if (editingCat?.id === deletingCat.id) resetCatForm();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete category.', 'error');
    } finally {
      setDeletingCat(null);
    }
  };

  const handleDeleteBook = async () => {
    if (!deletingBook) return;
    try {
      await removeProduct(
        deletingBook.id,
        deletingBook.coverStoragePath,
        deletingBook.pdfStoragePath
      );
      notify(t.admin.deletedSuccess);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete book.', 'error');
    } finally {
      setDeletingBook(null);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      await saveStoreSettings(
        {
          telegramHandle: telegramInput,
          heroTitleEn,
          heroTitleAr,
          heroSubtitleEn,
          heroSubtitleAr,
          aboutLeadEn,
          aboutLeadAr,
        },
        settingsExists
      );
      notify(t.admin.savedSuccess);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSettingsSaving(false);
    }
  };

  // Loading auth gate
  if (!authReady) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#100D0F] text-[#C9B8AB] text-sm">
        Verifying session…
      </div>
    );
  }

  // Unauthenticated login screen
  if (!user) {
    return (
      <div className="relative min-h-[82vh] flex items-center justify-center p-5 bg-[#100D0F] overflow-hidden">
        <img
          src={NOCTERA_BACKGROUNDS.heroSilk}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#100D0F]/75"
        />

        <div className="relative z-10 max-w-md w-full bg-[#191416] border border-[#F5EEE8]/12 p-8 md:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <Lock className="w-6 h-6 mx-auto text-[#9B1235]" aria-hidden="true" />
            <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">
              {t.admin.eyebrow}
            </p>
            <h1 className="font-editorial text-3xl text-[#F5EEE8]">
              {t.admin.signInHeading}
            </h1>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.admin.signInBody}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 border border-[#9B1235] bg-[#4A0718]/50 text-xs text-[#F5EEE8]">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            className="w-full py-3.5 px-6 bg-[#720D27] hover:bg-[#9B1235] disabled:opacity-50 text-sm font-medium text-[#F5EEE8] transition-colors cursor-pointer"
          >
            {signingIn ? 'Signing in…' : t.admin.signInGoogle}
          </button>

          <div className="pt-2 border-t border-[#F5EEE8]/10">
            <button
              type="button"
              onClick={() => setShowEmailLogin((v) => !v)}
              className="w-full text-center text-xs text-[#C9B8AB] hover:text-[#F5EEE8] transition-colors cursor-pointer"
            >
              {t.admin.useEmailOption}
            </button>

            {showEmailLogin && (
              <form onSubmit={handleEmailLogin} className="mt-4 space-y-3.5">
                <label className="block space-y-1">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.emailLabel}</span>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    dir="ltr"
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.passwordLabel}</span>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    dir="ltr"
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-2.5 border border-[#F5EEE8]/25 hover:border-[#9B1235] text-xs font-medium text-[#F5EEE8] transition-colors cursor-pointer"
                >
                  {t.admin.signInEmailBtn}
                </button>
                <p className="text-[11px] text-[#C9B8AB]/75 leading-relaxed">
                  {t.admin.emailSetupNote}
                </p>
              </form>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] pt-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.admin.backToStore}</span>
          </button>
        </div>
      </div>
    );
  }

  // Signed in but not authorized admin
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-5 bg-[#100D0F]">
        <div className="max-w-md w-full bg-[#191416] border border-[#9B1235]/60 p-8 text-center space-y-5">
          <Lock className="w-7 h-7 mx-auto text-[#9B1235]" aria-hidden="true" />
          <h1 className="font-editorial text-3xl text-[#F5EEE8]">
            {t.admin.unauthorizedTitle}
          </h1>
          <p className="text-sm text-[#C9B8AB] leading-relaxed">
            {t.admin.unauthorizedBody}
          </p>
          <p className="text-xs text-[#C9B8AB]/70 break-all">{user.email}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="px-5 py-2.5 bg-[#720D27] hover:bg-[#9B1235] text-xs text-[#F5EEE8] transition-colors cursor-pointer"
            >
              {t.admin.signOut}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 border border-[#F5EEE8]/25 text-xs text-[#F5EEE8] hover:border-[#F5EEE8]/50 transition-colors cursor-pointer"
            >
              {t.admin.backToStore}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = adminProducts.filter((p) => p.isPublished).length;
  const featuredCount = adminProducts.filter((p) => p.isFeatured).length;

  return (
    <div className="w-full min-h-[80vh] bg-[#100D0F] py-10 md:py-14">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10 space-y-10">
        {/* Dashboard header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#F5EEE8]/10">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">
              {t.admin.eyebrow}
            </p>
            <h1 className="font-editorial text-4xl md:text-5xl text-[#F5EEE8]">
              {t.admin.title}
            </h1>
            <p className="text-sm text-[#C9B8AB]">{t.admin.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 border border-[#F5EEE8]/20 hover:border-[#F5EEE8]/50 text-xs text-[#F5EEE8] transition-colors cursor-pointer"
            >
              {t.admin.backToStore}
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#F5EEE8]/20 hover:border-[#9B1235] text-xs text-[#C9B8AB] hover:text-[#F5EEE8] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.admin.signOut}</span>
            </button>
          </div>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: t.admin.stats.totalBooks, value: adminProducts.length },
            { label: t.admin.stats.published, value: publishedCount },
            { label: t.admin.stats.featured, value: featuredCount },
            { label: t.admin.stats.categories, value: categories.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 md:p-6 bg-[#191416] border border-[#F5EEE8]/10 space-y-2"
            >
              <p className="text-xs text-[#C9B8AB]">{stat.label}</p>
              <p className="font-editorial text-3xl md:text-4xl text-[#F5EEE8] tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Navigation tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EEE8]/10">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'products', label: t.admin.tabs.products },
                { id: 'categories', label: t.admin.tabs.categories },
                { id: 'settings', label: t.admin.tabs.settings },
              ] as { id: AdminTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 text-sm border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-[#9B1235] text-[#F5EEE8]'
                    : 'border-transparent text-[#C9B8AB] hover:text-[#F5EEE8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingBook(null);
                setBookModalOpen(true);
              }}
              className="mb-2 inline-flex items-center gap-2 px-5 py-2.5 bg-[#720D27] hover:bg-[#9B1235] text-xs font-medium text-[#F5EEE8] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.actions.addBook}</span>
            </button>
          )}
        </div>

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {categories.length === 0 && (
              <div className="p-4 border border-[#720D27] bg-[#4A0718]/30 text-sm text-[#F5EEE8]">
                {t.admin.needCategoryHint}
              </div>
            )}

            {adminProducts.length === 0 ? (
              <div className="py-16 px-6 text-center bg-[#191416] border border-[#F5EEE8]/10 space-y-4">
                <p className="text-sm text-[#C9B8AB]">{t.admin.emptyBooks}</p>
                {categories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBook(null);
                      setBookModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#720D27] hover:bg-[#9B1235] text-xs font-medium text-[#F5EEE8] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t.admin.actions.addBook}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#F5EEE8]/10 bg-[#191416]">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-[#F5EEE8]/10 text-xs text-[#C9B8AB]">
                      <th className="py-3.5 px-4 text-start font-medium">Book</th>
                      <th className="py-3.5 px-4 text-start font-medium">
                        {t.admin.form.category}
                      </th>
                      <th className="py-3.5 px-4 text-start font-medium">IQD</th>
                      <th className="py-3.5 px-4 text-start font-medium">Status</th>
                      <th className="py-3.5 px-4 text-end font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EEE8]/8 text-sm">
                    {adminProducts.map((product) => {
                      const cat = categories.find((c) => c.id === product.categoryId);
                      return (
                        <tr key={product.id} className="hover:bg-[#100D0F]/45">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-11 h-14 bg-[#100D0F] border border-[#F5EEE8]/10 shrink-0 flex items-center justify-center overflow-hidden">
                                {product.coverUrl ? (
                                  <img
                                    src={product.coverUrl}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="max-h-full max-w-full w-auto h-auto object-contain"
                                  />
                                ) : (
                                  <span className="text-[9px] text-[#C9B8AB]/50">—</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[#F5EEE8] font-medium truncate max-w-[240px]">
                                  {getProductTitle(product, lang)}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-[#C9B8AB]/75">
                                  {product.author && <span>{product.author}</span>}
                                  {product.pdfUrl && (
                                    <span className="inline-flex items-center gap-1">
                                      <FileText className="w-3 h-3" aria-hidden="true" />
                                      PDF
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-[#C9B8AB] whitespace-nowrap">
                            {getCategoryName(cat, lang) || '—'}
                          </td>
                          <td className="py-4 px-4 text-xs text-[#F5EEE8] tabular-nums whitespace-nowrap">
                            {formatIqdCompact(product.priceIqd)}
                          </td>
                          <td className="py-4 px-4 text-xs whitespace-nowrap">
                            <span
                              className={
                                product.isPublished
                                  ? 'text-[#F5EEE8]'
                                  : 'text-[#C9B8AB]/60'
                              }
                            >
                              {product.isPublished
                                ? t.admin.statusPublished
                                : t.admin.statusHidden}
                            </span>
                            {product.isFeatured && (
                              <span className="text-[#C9B8AB]">
                                {' '}
                                · {t.admin.statusFeatured}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                title={
                                  product.isPublished
                                    ? t.admin.actions.hide
                                    : t.admin.actions.publish
                                }
                                onClick={() =>
                                  void toggleProductField(
                                    product.id,
                                    'isPublished',
                                    !product.isPublished
                                  )
                                }
                                className="p-2 text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                              >
                                {product.isPublished ? (
                                  <Eye className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                title={t.admin.statusFeatured}
                                onClick={() =>
                                  void toggleProductField(
                                    product.id,
                                    'isFeatured',
                                    !product.isFeatured
                                  )
                                }
                                className={`p-2 cursor-pointer ${
                                  product.isFeatured
                                    ? 'text-[#9B1235]'
                                    : 'text-[#C9B8AB]/60 hover:text-[#F5EEE8]'
                                }`}
                              >
                                <Star
                                  className="w-4 h-4"
                                  fill={product.isFeatured ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                title={t.admin.actions.editBook}
                                onClick={() => {
                                  setEditingBook(product);
                                  setBookModalOpen(true);
                                }}
                                className="p-2 text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                title={t.admin.actions.delete}
                                onClick={() => setDeletingBook(product)}
                                className="p-2 text-[#C9B8AB]/70 hover:text-[#9B1235] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-[#191416] border border-[#F5EEE8]/10 p-6 md:p-7 space-y-4"
            >
              <h2 className="font-editorial text-2xl text-[#F5EEE8]">
                {editingCat ? t.admin.form.category : t.admin.actions.addCategory}
              </h2>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.catNameEn}</span>
                <input
                  type="text"
                  value={catNameEn}
                  onChange={(e) => setCatNameEn(e.target.value)}
                  dir="ltr"
                  maxLength={80}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.catNameAr}</span>
                <input
                  type="text"
                  value={catNameAr}
                  onChange={(e) => setCatNameAr(e.target.value)}
                  dir="rtl"
                  maxLength={80}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.catSlug}</span>
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    dir="ltr"
                    placeholder="novels"
                    maxLength={80}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-[#C9B8AB]">{t.admin.form.catOrder}</span>
                  <input
                    type="number"
                    min="0"
                    max="9999"
                    value={catOrder}
                    onChange={(e) => setCatOrder(e.target.value)}
                    className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8] tabular-nums"
                  />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.catDescEn}</span>
                <textarea
                  rows={2}
                  value={catDescEn}
                  onChange={(e) => setCatDescEn(e.target.value)}
                  dir="ltr"
                  maxLength={400}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.catDescAr}</span>
                <textarea
                  rows={2}
                  value={catDescAr}
                  onChange={(e) => setCatDescAr(e.target.value)}
                  dir="rtl"
                  maxLength={400}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-sm text-[#F5EEE8]"
                />
              </label>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={catSaving}
                  className="px-6 py-2.5 bg-[#720D27] hover:bg-[#9B1235] disabled:opacity-50 text-xs font-medium text-[#F5EEE8] cursor-pointer"
                >
                  {catSaving ? 'Saving…' : t.admin.actions.saveCategory}
                </button>
                {editingCat && (
                  <button
                    type="button"
                    onClick={resetCatForm}
                    className="px-4 py-2.5 border border-[#F5EEE8]/20 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                  >
                    {t.admin.actions.cancel}
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 bg-[#191416] border border-[#F5EEE8]/10 divide-y divide-[#F5EEE8]/8">
              {categories.length === 0 ? (
                <p className="p-10 text-center text-sm text-[#C9B8AB]">
                  {t.admin.emptyCategories}
                </p>
              ) : (
                categories.map((cat) => {
                  const bookCount = adminProducts.filter(
                    (p) => p.categoryId === cat.id
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="p-5 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-base text-[#F5EEE8] font-medium truncate">
                          {cat.nameEn || cat.nameAr}
                          {cat.nameEn && cat.nameAr && (
                            <span className="text-[#C9B8AB] font-normal">
                              {' '}
                              · {cat.nameAr}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#C9B8AB]/75 tabular-nums">
                          {cat.slug} · {bookCount}{' '}
                          {bookCount === 1
                            ? t.categories.editionCountSingle
                            : t.categories.editionCountPlural}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditCat(cat)}
                          className="p-2 text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCat(cat)}
                          className="p-2 text-[#C9B8AB]/70 hover:text-[#9B1235] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB: STORE SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl bg-[#191416] border border-[#F5EEE8]/10 p-6 md:p-8 space-y-6"
          >
            <label className="block space-y-1.5">
              <span className="text-xs text-[#C9B8AB]">
                {t.admin.form.telegramHandle}
              </span>
              <input
                type="text"
                value={telegramInput}
                onChange={(e) => setTelegramInput(e.target.value)}
                dir="ltr"
                maxLength={64}
                className="w-full max-w-xs bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.heroTitleEn}</span>
                <input
                  type="text"
                  value={heroTitleEn}
                  onChange={(e) => setHeroTitleEn(e.target.value)}
                  dir="ltr"
                  maxLength={160}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.heroTitleAr}</span>
                <input
                  type="text"
                  value={heroTitleAr}
                  onChange={(e) => setHeroTitleAr(e.target.value)}
                  dir="rtl"
                  maxLength={160}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">
                  {t.admin.form.heroSubtitleEn}
                </span>
                <textarea
                  rows={2}
                  value={heroSubtitleEn}
                  onChange={(e) => setHeroSubtitleEn(e.target.value)}
                  dir="ltr"
                  maxLength={320}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">
                  {t.admin.form.heroSubtitleAr}
                </span>
                <textarea
                  rows={2}
                  value={heroSubtitleAr}
                  onChange={(e) => setHeroSubtitleAr(e.target.value)}
                  dir="rtl"
                  maxLength={320}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.aboutLeadEn}</span>
                <textarea
                  rows={3}
                  value={aboutLeadEn}
                  onChange={(e) => setAboutLeadEn(e.target.value)}
                  dir="ltr"
                  maxLength={1500}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[#C9B8AB]">{t.admin.form.aboutLeadAr}</span>
                <textarea
                  rows={3}
                  value={aboutLeadAr}
                  onChange={(e) => setAboutLeadAr(e.target.value)}
                  dir="rtl"
                  maxLength={1500}
                  className="w-full bg-[#100D0F] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3.5 text-sm text-[#F5EEE8]"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={settingsSaving}
              className="px-7 py-3 bg-[#720D27] hover:bg-[#9B1235] disabled:opacity-50 text-xs font-medium text-[#F5EEE8] cursor-pointer"
            >
              {settingsSaving ? 'Saving…' : t.admin.actions.saveSettings}
            </button>
          </form>
        )}
      </div>

      {/* Add / Edit Book Modal */}
      {bookModalOpen && (
        <BookFormModal
          initialProduct={editingBook}
          categories={categories}
          uid={user.uid}
          onClose={() => {
            setBookModalOpen(false);
            setEditingBook(null);
          }}
          onSaved={() => {
            setBookModalOpen(false);
            setEditingBook(null);
          }}
        />
      )}

      {/* Delete Book confirmation */}
      {deletingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#100D0F]/80"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-[#191416] border border-[#9B1235]/60 p-7 space-y-5">
            <h3 className="font-editorial text-2xl text-[#F5EEE8]">
              {getProductTitle(deletingBook, lang)}
            </h3>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.admin.deleteBookConfirm}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingBook(null)}
                className="px-4 py-2 border border-[#F5EEE8]/20 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
              >
                {t.admin.actions.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteBook()}
                className="px-5 py-2 bg-[#9B1235] hover:bg-[#720D27] text-xs font-medium text-[#F5EEE8] cursor-pointer"
              >
                {t.admin.actions.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category confirmation */}
      {deletingCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#100D0F]/80"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-[#191416] border border-[#9B1235]/60 p-7 space-y-5">
            <h3 className="font-editorial text-2xl text-[#F5EEE8]">
              {getCategoryName(deletingCat, lang)}
            </h3>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.admin.deleteCatConfirm}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingCat(null)}
                className="px-4 py-2 border border-[#F5EEE8]/20 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
              >
                {t.admin.actions.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteCategory()}
                className="px-5 py-2 bg-[#9B1235] hover:bg-[#720D27] text-xs font-medium text-[#F5EEE8] cursor-pointer"
              >
                {t.admin.actions.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
