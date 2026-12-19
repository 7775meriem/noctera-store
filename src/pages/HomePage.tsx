import { ArrowRight, ArrowLeft, Send } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS } from '../lib/assets';
import { getCategoryDesc, getCategoryName } from '../lib/format';

export function HomePage() {
  const {
    lang,
    dir,
    t,
    navigate,
    publishedProducts,
    categories,
    catalogLoading,
    settings,
    telegramHandle,
  } = useStore();

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const heroTitle =
    lang === 'ar'
      ? settings?.heroTitleAr || t.hero.title
      : settings?.heroTitleEn || t.hero.title;

  const heroSubtitle =
    lang === 'ar'
      ? settings?.heroSubtitleAr || t.hero.subtitle
      : settings?.heroSubtitleEn || t.hero.subtitle;

  const aboutLead =
    lang === 'ar'
      ? settings?.aboutLeadAr || t.home.aboutBody
      : settings?.aboutLeadEn || t.home.aboutBody;

  const featuredProducts = publishedProducts.filter((p) => p.isFeatured);
  const displayedEditions =
    featuredProducts.length > 0
      ? featuredProducts.slice(0, 6)
      : publishedProducts.slice(0, 6);

  return (
    <div className="w-full">
      {/* 1. Editorial Hero with Burgundy Satin Atmosphere */}
      <section className="relative min-h-[78vh] md:min-h-[84vh] flex items-center overflow-hidden bg-[#100D0F] border-b border-[#F5EEE8]/10">
        <img
          src={NOCTERA_BACKGROUNDS.heroSilk}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#100D0F]/92 via-[#100D0F]/68 to-[#4A0718]/28 rtl:bg-gradient-to-l"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#100D0F] via-transparent to-[#100D0F]/35"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] w-full px-5 md:px-10 py-20 md:py-28 animate-noctera-enter">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs md:text-[13px] tracking-[0.2em] text-[#C9B8AB]">
              {t.hero.kicker}
              <span className="mx-2.5 text-[#720D27]" aria-hidden="true">·</span>
              <span>{t.brandAlt}</span>
            </p>
            <h1 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[1.06] font-normal text-[#F5EEE8] text-balance">
              {heroTitle}
            </h1>
            <p className="text-base md:text-lg text-[#C9B8AB] leading-relaxed max-w-xl">
              {heroSubtitle}
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#720D27] hover:bg-[#9B1235] text-sm font-medium text-[#F5EEE8] transition-colors cursor-pointer"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={`https://t.me/${telegramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#F5EEE8]/25 hover:border-[#F5EEE8]/60 text-sm text-[#F5EEE8] transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.hero.ctaSecondary}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Editions */}
      <section className="relative py-20 md:py-28 bg-[#100D0F] border-b border-[#F5EEE8]/10 overflow-hidden">
        <div className="mx-auto max-w-[1320px] px-5 md:px-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs tracking-[0.18em] text-[#C9B8AB]">
                {t.home.featuredEyebrow}
              </p>
              <h2 className="font-editorial text-3xl md:text-5xl font-normal text-[#F5EEE8]">
                {t.home.featuredTitle}
              </h2>
              <p className="text-sm md:text-base text-[#C9B8AB] leading-relaxed">
                {t.home.featuredSubtitle}
              </p>
            </div>
            {publishedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2 text-sm text-[#F5EEE8] hover:text-[#C9B8AB] border-b border-[#F5EEE8]/30 hover:border-[#9B1235] pb-1 transition-colors cursor-pointer self-start md:self-auto"
              >
                <span>{t.home.viewAll}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-[#191416] border border-[#F5EEE8]/8 aspect-[3/4] animate-pulse"
                />
              ))}
            </div>
          ) : displayedEditions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-8">
              {displayedEditions.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="relative overflow-hidden border border-[#F5EEE8]/12 bg-[#191416]">
              <img
                src={NOCTERA_BACKGROUNDS.catalogMarble}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#100D0F]/90 via-[#100D0F]/70 to-[#100D0F]/80"
              />
              <div className="relative z-10 px-6 py-16 md:py-24 text-center max-w-xl mx-auto space-y-5">
                <p className="font-editorial text-2xl md:text-4xl text-[#F5EEE8]">
                  {t.home.emptyTitle}
                </p>
                <p className="text-sm md:text-base text-[#C9B8AB] leading-relaxed">
                  {t.home.emptyBody}
                </p>
                <div className="pt-2">
                  <a
                    href={`https://t.me/${telegramHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#4A0718] hover:bg-[#720D27] border border-[#9B1235]/50 text-sm text-[#F5EEE8] transition-colors"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{t.home.emptyCta}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Dynamic Categories Shelf (only shows categories created in catalog) */}
      {categories.length > 0 && (
        <section className="relative py-20 md:py-24 border-b border-[#F5EEE8]/10 overflow-hidden bg-[#191416]">
          <img
            src={NOCTERA_BACKGROUNDS.categoriesVelvet}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-22"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#100D0F]/72"
          />
          <div className="mx-auto max-w-[1320px] px-5 md:px-10 relative z-10">
            <div className="space-y-3 mb-12">
              <p className="text-xs tracking-[0.18em] text-[#C9B8AB]">
                {t.home.categoriesEyebrow}
              </p>
              <h2 className="font-editorial text-3xl md:text-5xl font-normal text-[#F5EEE8]">
                {t.home.categoriesTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const count = publishedProducts.filter((p) => p.categoryId === cat.id).length;
                const desc = getCategoryDesc(cat, lang);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                    className="group text-start p-7 bg-[#191416]/88 backdrop-blur-xs border border-[#F5EEE8]/12 hover:border-[#9B1235] transition-all cursor-pointer flex flex-col justify-between min-h-[168px]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-editorial text-2xl md:text-[28px] text-[#F5EEE8] group-hover:text-[#C9B8AB] transition-colors">
                          {getCategoryName(cat, lang)}
                        </h3>
                        <span className="text-xs text-[#C9B8AB]/80 tabular-nums shrink-0">
                          {count}{' '}
                          {count === 1
                            ? t.categories.editionCountSingle
                            : t.categories.editionCountPlural}
                        </span>
                      </div>
                      {desc && (
                        <p className="text-sm text-[#C9B8AB] leading-relaxed line-clamp-2">
                          {desc}
                        </p>
                      )}
                    </div>
                    <div className="pt-6 inline-flex items-center gap-2 text-xs text-[#C9B8AB] group-hover:text-[#F5EEE8] transition-colors">
                      <span>{t.categories.browseShelf}</span>
                      <ArrowIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. About NOCTERA Editorial Split */}
      <section className="relative py-20 md:py-28 bg-[#100D0F]">
        <div className="mx-auto max-w-[1320px] px-5 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[460px] overflow-hidden border border-[#F5EEE8]/10 bg-[#191416]">
              <img
                src={NOCTERA_BACKGROUNDS.aboutRoses}
                alt="Dark burgundy velvet roses in editorial candlelight"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#100D0F]/55 via-transparent to-transparent"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 lg:ps-4">
              <p className="text-xs tracking-[0.18em] text-[#C9B8AB]">
                {t.home.aboutEyebrow}
              </p>
              <h2 className="font-editorial text-3xl md:text-5xl font-normal text-[#F5EEE8] leading-[1.12] text-balance">
                {t.home.aboutTitle}
              </h2>
              <p className="text-sm md:text-base text-[#C9B8AB] leading-[1.85] max-w-xl">
                {aboutLead}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-2 text-sm text-[#F5EEE8] hover:text-[#C9B8AB] border-b border-[#720D27] hover:border-[#9B1235] pb-1.5 transition-colors cursor-pointer"
                >
                  <span>{t.home.aboutLink}</span>
                  <ArrowIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
