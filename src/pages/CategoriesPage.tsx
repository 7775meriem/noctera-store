import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS } from '../lib/assets';
import { getCategoryDesc, getCategoryName } from '../lib/format';

export function CategoriesPage() {
  const { lang, dir, t, categories, publishedProducts, navigate } = useStore();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="w-full bg-[#100D0F] min-h-[70vh]">
      <section className="relative overflow-hidden border-b border-[#F5EEE8]/10 bg-[#191416]">
        <img
          src={NOCTERA_BACKGROUNDS.categoriesVelvet}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#100D0F] via-[#100D0F]/65 to-[#100D0F]/45"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 md:px-10 py-16 md:py-24 space-y-4">
          <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">
            {t.categories.eyebrow}
          </p>
          <h1 className="font-editorial text-4xl md:text-6xl font-normal text-[#F5EEE8]">
            {t.categories.title}
          </h1>
          <p className="text-sm md:text-base text-[#C9B8AB] max-w-xl leading-relaxed">
            {t.categories.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 md:px-10 py-14 md:py-20">
        {categories.length === 0 ? (
          <div className="border border-[#F5EEE8]/10 bg-[#191416] px-6 py-20 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-editorial text-3xl text-[#F5EEE8]">
              {t.categories.emptyTitle}
            </h2>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.categories.emptyBody}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {categories.map((cat) => {
              const count = publishedProducts.filter((p) => p.categoryId === cat.id).length;
              const desc = getCategoryDesc(cat, lang);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                  className="group text-start p-8 bg-[#191416] border border-[#F5EEE8]/10 hover:border-[#9B1235] transition-all cursor-pointer flex flex-col justify-between min-h-[210px]"
                >
                  <div className="space-y-3">
                    <p className="text-xs text-[#C9B8AB]/80 tabular-nums">
                      {count}{' '}
                      {count === 1
                        ? t.categories.editionCountSingle
                        : t.categories.editionCountPlural}
                    </p>
                    <h2 className="font-editorial text-3xl text-[#F5EEE8] group-hover:text-[#C9B8AB] transition-colors">
                      {getCategoryName(cat, lang)}
                    </h2>
                    {desc && (
                      <p className="text-sm text-[#C9B8AB] leading-relaxed">{desc}</p>
                    )}
                  </div>
                  <div className="pt-8 inline-flex items-center gap-2 text-xs text-[#F5EEE8] group-hover:text-[#C9B8AB] transition-colors">
                    <span>{t.categories.browseShelf}</span>
                    <ArrowIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
