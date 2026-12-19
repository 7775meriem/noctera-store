import { useEffect, useMemo, useState } from 'react';
import { Search, Send, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS } from '../lib/assets';
import { getCategoryName, getProductTitle } from '../lib/format';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'title';

export function ShopPage() {
  const { lang, t, publishedProducts, categories, catalogLoading, telegramHandle } =
    useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('category') || 'all';
  });
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) setSelectedCategory(cat);
  }, []);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const list = publishedProducts.filter((product) => {
      if (selectedCategory !== 'all' && product.categoryId !== selectedCategory) {
        return false;
      }
      if (!needle) return true;
      return (
        product.titleEn.toLowerCase().includes(needle) ||
        product.titleAr.toLowerCase().includes(needle) ||
        product.author.toLowerCase().includes(needle) ||
        product.shortDescriptionEn.toLowerCase().includes(needle) ||
        product.shortDescriptionAr.toLowerCase().includes(needle)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceIqd - b.priceIqd);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceIqd - a.priceIqd);
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => getProductTitle(a, lang).localeCompare(getProductTitle(b, lang)));
    } else {
      sorted.sort(
        (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
      );
    }
    return sorted;
  }, [publishedProducts, selectedCategory, search, sortBy, lang]);

  const activeFilters = selectedCategory !== 'all' || search.trim().length > 0;

  return (
    <div className="w-full bg-[#100D0F] min-h-[70vh]">
      {/* Atmospheric Marble Banner */}
      <section className="relative overflow-hidden border-b border-[#F5EEE8]/10 bg-[#191416]">
        <img
          src={NOCTERA_BACKGROUNDS.catalogMarble}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#100D0F] via-[#100D0F]/62 to-[#100D0F]/45"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 md:px-10 py-16 md:py-24 space-y-4">
          <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">{t.shop.eyebrow}</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-normal text-[#F5EEE8]">
            {t.shop.title}
          </h1>
          <p className="text-sm md:text-base text-[#C9B8AB] max-w-xl leading-relaxed">
            {t.shop.subtitle}
          </p>
        </div>
      </section>

      {/* Toolbar & Grid */}
      <section className="mx-auto max-w-[1320px] px-5 md:px-10 py-12 md:py-16 space-y-10">
        {publishedProducts.length > 0 && (
          <div className="space-y-6 pb-8 border-b border-[#F5EEE8]/10">
            <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#C9B8AB]/70 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.shop.searchPlaceholder}
                  className="w-full bg-[#191416] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-3 ps-11 pe-10 text-sm text-[#F5EEE8] placeholder:text-[#C9B8AB]/50 transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 -translate-y-1/2 end-3 p-1 text-[#C9B8AB] hover:text-[#F5EEE8] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs text-[#C9B8AB] tabular-nums whitespace-nowrap">
                  {filtered.length}{' '}
                  {filtered.length === 1 ? t.shop.countSingle : t.shop.countPlural}
                </span>
                <label className="flex items-center gap-2 text-xs text-[#C9B8AB]">
                  <span className="whitespace-nowrap">{t.shop.sortLabel}</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-[#191416] border border-[#F5EEE8]/15 focus:border-[#9B1235] focus:outline-none py-2.5 px-3 text-xs text-[#F5EEE8] cursor-pointer"
                  >
                    <option value="newest">{t.shop.sortNewest}</option>
                    <option value="price-asc">{t.shop.sortPriceAsc}</option>
                    <option value="price-desc">{t.shop.sortPriceDesc}</option>
                    <option value="title">{t.shop.sortTitle}</option>
                  </select>
                </label>
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'all'
                      ? 'bg-[#720D27] border-[#720D27] text-[#F5EEE8]'
                      : 'bg-transparent border-[#F5EEE8]/15 text-[#C9B8AB] hover:border-[#F5EEE8]/40 hover:text-[#F5EEE8]'
                  }`}
                >
                  {t.shop.allCategories}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat.id
                        ? 'bg-[#720D27] border-[#720D27] text-[#F5EEE8]'
                        : 'bg-transparent border-[#F5EEE8]/15 text-[#C9B8AB] hover:border-[#F5EEE8]/40 hover:text-[#F5EEE8]'
                    }`}
                  >
                    {getCategoryName(cat, lang)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {catalogLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-[#191416] border border-[#F5EEE8]/8 animate-pulse"
              />
            ))}
          </div>
        ) : publishedProducts.length === 0 ? (
          <div className="border border-[#F5EEE8]/10 bg-[#191416] px-6 py-20 text-center max-w-2xl mx-auto space-y-5">
            <h2 className="font-editorial text-3xl text-[#F5EEE8]">
              {t.shop.emptyCatalogTitle}
            </h2>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.shop.emptyCatalogBody}
            </p>
            <div className="pt-2">
              <a
                href={`https://t.me/${telegramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#720D27] hover:bg-[#9B1235] text-sm text-[#F5EEE8] transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>@{telegramHandle}</span>
              </a>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#F5EEE8]/10 bg-[#191416] px-6 py-16 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-editorial text-2xl text-[#F5EEE8]">
              {t.shop.noResultsTitle}
            </h2>
            <p className="text-sm text-[#C9B8AB]">{t.shop.noResultsBody}</p>
            {activeFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
                className="mt-2 px-5 py-2.5 border border-[#F5EEE8]/25 hover:border-[#9B1235] text-xs text-[#F5EEE8] transition-colors cursor-pointer"
              >
                {t.shop.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-7">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
