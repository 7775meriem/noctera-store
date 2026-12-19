import { useState } from 'react';
import { Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildTelegramProductUrl,
  formatIqd,
  getCategoryName,
  getProductShortDesc,
  getProductTitle,
} from '../lib/format';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang, t, navigate, categories, telegramHandle } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const category = categories.find((c) => c.id === product.categoryId);
  const title = getProductTitle(product, lang);
  const shortDesc = getProductShortDesc(product, lang);
  const telegramUrl = buildTelegramProductUrl(product, lang, telegramHandle);

  return (
    <article className="group flex flex-col h-full bg-[#191416] border border-[#F5EEE8]/10 hover:border-[#720D27]/70 transition-all duration-200 hover:-translate-y-0.5">
      {/* Original uploaded cover — exact aspect ratio preserved without cropping or color changes */}
      <a
        href={`/product/${product.id}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/product/${product.id}`);
        }}
        className="relative aspect-[3/4] w-full bg-[#100D0F] flex items-center justify-center p-4 overflow-hidden border-b border-[#F5EEE8]/8"
      >
        {product.coverUrl && !imgFailed ? (
          <img
            src={product.coverUrl}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-300 ease-out group-hover:scale-[1.025]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-4 border border-dashed border-[#F5EEE8]/12">
            <span className="font-editorial text-lg tracking-[0.2em] text-[#C9B8AB]/60">
              NOCTERA
            </span>
            <span className="mt-2 text-xs text-[#C9B8AB]/50">
              {t.product.noCoverLabel}
            </span>
          </div>
        )}
      </a>

      {/* Card copy & actions */}
      <div className="flex-1 flex flex-col p-5 md:p-6 gap-3">
        {(category || product.isFeatured) && (
          <div className="flex items-center gap-2 text-xs text-[#C9B8AB]/85">
            {category && <span>{getCategoryName(category, lang)}</span>}
            {category && product.isFeatured && <span aria-hidden="true">·</span>}
            {product.isFeatured && (
              <span className="text-[#C9B8AB]">{t.admin.statusFeatured}</span>
            )}
          </div>
        )}

        <h3 className="font-editorial text-xl md:text-2xl leading-snug text-[#F5EEE8]">
          <a
            href={`/product/${product.id}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/product/${product.id}`);
            }}
            className="hover:text-[#C9B8AB] transition-colors"
          >
            {title}
          </a>
        </h3>

        {shortDesc && (
          <p className="text-sm text-[#C9B8AB] leading-relaxed line-clamp-2">
            {shortDesc}
          </p>
        )}

        <div className="mt-auto pt-4 space-y-4">
          <div className="text-[15px] font-medium text-[#F5EEE8] tabular-nums">
            {formatIqd(product.priceIqd, lang)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate(`/product/${product.id}`)}
              className="py-2.5 px-4 text-xs font-medium border border-[#F5EEE8]/20 text-[#F5EEE8] hover:border-[#F5EEE8]/50 hover:bg-[#F5EEE8]/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.product.viewDetails}
            </button>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 text-xs font-medium bg-[#720D27] hover:bg-[#9B1235] text-[#F5EEE8] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.product.orderTelegram}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
