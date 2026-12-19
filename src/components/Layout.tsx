import { useState, type ReactNode } from 'react';
import {
  Globe,
  Menu,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NOCTERA_MOTIFS } from '../lib/assets';
import {
  buildTelegramBagUrl,
  formatIqd,
  formatIqdCompact,
  getProductTitle,
} from '../lib/format';

export function Layout({ children }: { children: ReactNode }) {
  const {
    lang,
    toggleLang,
    t,
    pathname,
    navigate,
    bag,
    bagCount,
    bagOpen,
    setBagOpen,
    publishedProducts,
    removeFromBag,
    updateBagQty,
    clearBag,
    telegramHandle,
    toasts,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: t.nav.home },
    { path: '/shop', label: t.nav.shop },
    { path: '/categories', label: t.nav.categories },
    { path: '/about', label: t.nav.about },
    { path: '/contact', label: t.nav.contact },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const bagDetails = bag
    .map((item) => {
      const product = publishedProducts.find((p) => p.id === item.productId);
      if (!product) return null;
      return { product, quantity: item.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const bagTotal = bagDetails.reduce(
    (sum, item) => sum + item.product.priceIqd * item.quantity,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#100D0F] text-[#F5EEE8]">
      {/* Refined single-row 3-zone header */}
      <header className="sticky top-0 z-40 border-b border-[#F5EEE8]/10 bg-[#100D0F]/88 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-editorial text-2xl md:text-[26px] font-medium tracking-[0.22em] text-[#F5EEE8] hover:text-[#C9B8AB] transition-colors whitespace-nowrap shrink-0"
          >
            NOCTERA
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[13px] tracking-[0.04em] text-[#C9B8AB]"
          >
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F5EEE8] ${
                  isActive(item.path)
                    ? 'text-[#F5EEE8] after:absolute after:bottom-0 after:inset-x-0 after:h-px after:bg-[#9B1235]'
                    : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language & Reading Bag */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'en' ? 'Switch to Arabic' : 'Switch to English'}
              className="flex items-center gap-1.5 px-3 py-2 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] border border-transparent hover:border-[#F5EEE8]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={t.nav.bag}
              className="relative flex items-center gap-2 px-3 py-2 text-xs text-[#F5EEE8] border border-[#F5EEE8]/20 hover:border-[#9B1235] hover:bg-[#4A0718]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              {bagCount > 0 && (
                <span className="tabular-nums text-[12px] font-medium text-[#F5EEE8]">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden flex items-center justify-center w-10 h-10 text-[#F5EEE8] hover:text-[#C9B8AB] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#F5EEE8]/10 bg-[#100D0F] px-5 py-6">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    navigate(item.path);
                  }}
                  className={`py-3 text-base border-b border-[#F5EEE8]/8 transition-colors ${
                    isActive(item.path) ? 'text-[#F5EEE8]' : 'text-[#C9B8AB]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main page content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Luxury dark editorial footer */}
      <footer className="relative border-t border-[#F5EEE8]/10 bg-[#100D0F] overflow-hidden">
        <div className="mx-auto max-w-[1320px] px-5 md:px-10 py-14 md:py-20 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            {/* Brand column */}
            <div className="md:col-span-5 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={NOCTERA_MOTIFS.crimsonCross}
                  alt="NOCTERA crest motif"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 object-contain opacity-85"
                />
                <div className="flex items-baseline gap-3">
                  <span className="font-editorial text-2xl tracking-[0.2em] text-[#F5EEE8]">
                    NOCTERA
                  </span>
                  <span className="text-sm text-[#C9B8AB] font-medium">نوكتيرا</span>
                </div>
              </div>
              <p className="text-sm text-[#C9B8AB] leading-relaxed max-w-sm">
                {t.footer.tagline}
              </p>
            </div>

            {/* Navigation column */}
            <div className="md:col-span-4 space-y-4">
              <h2 className="text-xs tracking-[0.16em] text-[#C9B8AB]">
                {t.footer.exploreHeading}
              </h2>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.path);
                      }}
                      className="text-[#F5EEE8]/80 hover:text-[#F5EEE8] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Order desk column */}
            <div className="md:col-span-3 space-y-4">
              <h2 className="text-xs tracking-[0.16em] text-[#C9B8AB]">
                {t.footer.deskHeading}
              </h2>
              <a
                href={`https://t.me/${telegramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-2.5 border border-[#720D27] bg-[#4A0718]/45 hover:bg-[#720D27] text-sm text-[#F5EEE8] transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="whitespace-nowrap">@{telegramHandle}</span>
              </a>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#F5EEE8]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C9B8AB]/80">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className="hover:text-[#F5EEE8] transition-colors"
            >
              {t.nav.ownerStudio}
            </a>
          </div>
        </div>
      </footer>

      {/* Reading Bag slide-over drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.bag.title}>
          <div
            className="absolute inset-0 bg-[#100D0F]/75 backdrop-blur-xs"
            onClick={() => setBagOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md bg-[#191416] border-s border-[#F5EEE8]/12 flex flex-col h-full animate-noctera-enter">
            <div className="px-6 py-5 border-b border-[#F5EEE8]/10 flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#F5EEE8]">{t.bag.title}</h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close"
                className="w-10 h-10 flex items-center justify-center text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {bagDetails.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                  <ShoppingBag className="w-9 h-9 text-[#720D27]" strokeWidth={1.25} aria-hidden="true" />
                  <h3 className="font-editorial text-2xl text-[#F5EEE8]">
                    {t.bag.emptyTitle}
                  </h3>
                  <p className="text-sm text-[#C9B8AB] max-w-xs leading-relaxed">
                    {t.bag.emptyBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBagOpen(false);
                      navigate('/shop');
                    }}
                    className="mt-2 px-6 py-2.5 bg-[#720D27] hover:bg-[#9B1235] text-sm text-[#F5EEE8] transition-colors cursor-pointer"
                  >
                    {t.hero.ctaPrimary}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F5EEE8]/10">
                  {bagDetails.map(({ product, quantity }) => (
                    <li key={product.id} className="py-5 flex gap-4">
                      <div className="w-16 h-22 bg-[#100D0F] shrink-0 flex items-center justify-center overflow-hidden border border-[#F5EEE8]/10">
                        {product.coverUrl ? (
                          <img
                            src={product.coverUrl}
                            alt={getProductTitle(product, lang)}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-[#C9B8AB]/60 text-center px-1">
                            {t.brand}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-sm font-medium text-[#F5EEE8] truncate">
                            {getProductTitle(product, lang)}
                          </p>
                          <p className="text-xs text-[#C9B8AB] mt-1 tabular-nums">
                            {formatIqdCompact(product.priceIqd)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-3">
                          <div className="flex items-center border border-[#F5EEE8]/15">
                            <button
                              type="button"
                              onClick={() => updateBagQty(product.id, quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums text-[#F5EEE8]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQty(product.id, quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromBag(product.id)}
                            aria-label={t.bag.remove}
                            className="p-2 text-[#C9B8AB]/70 hover:text-[#9B1235] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {bagDetails.length > 0 && (
              <div className="px-6 py-6 border-t border-[#F5EEE8]/12 bg-[#100D0F]/60 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#C9B8AB]">{t.bag.total}</span>
                  <span className="font-editorial text-2xl text-[#F5EEE8] tabular-nums">
                    {formatIqd(bagTotal, lang)}
                  </span>
                </div>
                <a
                  href={buildTelegramBagUrl(bagDetails, lang, telegramHandle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 bg-[#720D27] hover:bg-[#9B1235] text-sm font-medium text-[#F5EEE8] transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{t.bag.orderAll}</span>
                </a>
                <p className="text-xs text-[#C9B8AB]/80 text-center leading-relaxed">
                  {t.bag.note}
                </p>
                <button
                  type="button"
                  onClick={clearBag}
                  className="w-full py-2 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] transition-colors cursor-pointer"
                >
                  {t.bag.clear}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Subtle toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 end-5 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 text-sm border backdrop-blur-md animate-noctera-enter ${
                toast.tone === 'error'
                  ? 'bg-[#4A0718]/95 border-[#9B1235] text-[#F5EEE8]'
                  : 'bg-[#191416]/95 border-[#F5EEE8]/20 text-[#F5EEE8]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
