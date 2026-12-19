import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Send, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildTelegramProductUrl,
  formatIqd,
  getCategoryName,
  getProductFullDesc,
  getProductTitle,
} from '../lib/format';

export function ProductDetailPage({ productId }: { productId: string }) {
  const {
    lang,
    dir,
    t,
    navigate,
    publishedProducts,
    adminProducts,
    isAdmin,
    categories,
    bag,
    addToBag,
    catalogLoading,
    telegramHandle,
  } = useStore();

  const [imgFailed, setImgFailed] = useState(false);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const product =
    publishedProducts.find((p) => p.id === productId) ||
    (isAdmin ? adminProducts.find((p) => p.id === productId) : undefined);

  if (catalogLoading) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 md:px-10 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-6 aspect-[3/4] bg-[#191416]" />
          <div className="lg:col-span-6 space-y-6 py-8">
            <div className="h-4 w-32 bg-[#191416]" />
            <div className="h-12 w-3/4 bg-[#191416]" />
            <div className="h-6 w-40 bg-[#191416]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-5 py-28 text-center space-y-5">
        <h1 className="font-editorial text-4xl text-[#F5EEE8]">
          {t.product.notFoundTitle}
        </h1>
        <p className="text-sm text-[#C9B8AB] leading-relaxed">
          {t.product.notFoundBody}
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#F5EEE8]/25 hover:border-[#9B1235] text-sm text-[#F5EEE8] transition-colors cursor-pointer"
          >
            <BackIcon className="w-4 h-4" aria-hidden="true" />
            <span>{t.product.backToShop}</span>
          </button>
        </div>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const title = getProductTitle(product, lang);
  const description = getProductFullDesc(product, lang);
  const inBag = bag.some((item) => item.productId === product.id);
  const telegramUrl = buildTelegramProductUrl(product, lang, telegramHandle);

  const candidateMetaRows: Array<{ label: string; value: string } | null> = [
    product.author ? { label: t.product.author, value: product.author } : null,
    category ? { label: t.product.category, value: getCategoryName(category, lang) } : null,
    product.format ? { label: t.product.format, value: product.format } : null,
    product.pages > 0 ? { label: t.product.pages, value: String(product.pages) } : null,
    product.languageLabel
      ? { label: t.product.language, value: product.languageLabel }
      : null,
  ];
  const metaRows = candidateMetaRows.filter(
    (x): x is { label: string; value: string } => x !== null
  );

  return (
    <div className="w-full bg-[#100D0F] min-h-[75vh]">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10 py-10 md:py-16">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 text-xs text-[#C9B8AB] hover:text-[#F5EEE8] transition-colors mb-10 cursor-pointer"
        >
          <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.product.backToShop}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Original full cover display — never cropped or altered */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="bg-[#191416] border border-[#F5EEE8]/10 p-6 md:p-10 flex items-center justify-center min-h-[380px] md:min-h-[540px]">
              {product.coverUrl && !imgFailed ? (
                <img
                  src={product.coverUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="max-h-[72vh] max-w-full w-auto h-auto object-contain"
                />
              ) : (
                <div className="w-full aspect-[3/4] max-w-xs border border-dashed border-[#F5EEE8]/15 flex flex-col items-center justify-center text-center p-6">
                  <span className="font-editorial text-2xl tracking-[0.22em] text-[#C9B8AB]/60">
                    NOCTERA
                  </span>
                  <span className="mt-2 text-xs text-[#C9B8AB]/50">
                    {t.product.noCoverLabel}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Contiguous purchase & editorial details module */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              {!product.isPublished && isAdmin && (
                <p className="text-xs text-[#C9B8AB] border-b border-[#9B1235] pb-2 inline-block">
                  {t.admin.previewNote}
                </p>
              )}
              {category && (
                <p className="text-xs tracking-[0.16em] text-[#C9B8AB]">
                  {getCategoryName(category, lang)}
                </p>
              )}
              <h1 className="font-editorial text-4xl md:text-5xl font-normal text-[#F5EEE8] leading-[1.12] text-balance">
                {title}
              </h1>
              {product.author && (
                <p className="text-base text-[#C9B8AB]">{product.author}</p>
              )}
            </div>

            <div className="py-6 border-y border-[#F5EEE8]/10 space-y-5">
              <div>
                <p className="text-xs text-[#C9B8AB] mb-1.5">{t.product.priceLabel}</p>
                <p className="font-editorial text-3xl md:text-4xl text-[#F5EEE8] tabular-nums">
                  {formatIqd(product.priceIqd, lang)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2.5 py-4 px-6 bg-[#720D27] hover:bg-[#9B1235] text-sm font-medium text-[#F5EEE8] transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{t.product.orderTelegram}</span>
                </a>
                <button
                  type="button"
                  onClick={() => addToBag(product.id)}
                  className="sm:w-auto inline-flex items-center justify-center gap-2 py-4 px-6 border border-[#F5EEE8]/25 hover:border-[#F5EEE8]/60 text-sm text-[#F5EEE8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {inBag ? (
                    <>
                      <Check className="w-4 h-4 text-[#C9B8AB]" aria-hidden="true" />
                      <span>{t.product.inBag}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>{t.product.addToBag}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-[#C9B8AB]/85 leading-relaxed">
                {t.product.orderingNote}
              </p>
            </div>

            {description && (
              <div className="space-y-3">
                <p className="text-sm md:text-[15px] text-[#F5EEE8]/90 leading-[1.9] whitespace-pre-line">
                  {description}
                </p>
              </div>
            )}

            {metaRows.length > 0 && (
              <dl className="divide-y divide-[#F5EEE8]/10 border-t border-[#F5EEE8]/10">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-3.5 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <dt className="text-[#C9B8AB]">{row.label}</dt>
                    <dd className="text-[#F5EEE8] text-end tabular-nums">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
