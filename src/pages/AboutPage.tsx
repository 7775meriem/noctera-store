import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS, NOCTERA_MOTIFS } from '../lib/assets';

export function AboutPage() {
  const { lang, t, settings } = useStore();
  const lead =
    lang === 'ar'
      ? settings?.aboutLeadAr || t.about.lead
      : settings?.aboutLeadEn || t.about.lead;

  return (
    <div className="w-full bg-[#100D0F]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#F5EEE8]/10 bg-[#191416]">
        <img
          src={NOCTERA_BACKGROUNDS.aboutRoses}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#100D0F] via-[#100D0F]/65 to-[#100D0F]/45"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 md:px-10 py-20 md:py-28 space-y-5 max-w-3xl">
          <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">{t.about.eyebrow}</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-normal text-[#F5EEE8] leading-[1.08] text-balance">
            {t.about.title}
          </h1>
          <p className="text-base md:text-lg text-[#C9B8AB] leading-relaxed">{lead}</p>
        </div>
      </section>

      {/* Brand Story */}
      <section className="mx-auto max-w-[1320px] px-5 md:px-10 py-20 md:py-28 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-3xl md:text-4xl text-[#F5EEE8] text-balance">
              {t.about.storyHeading}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6 text-sm md:text-base text-[#C9B8AB] leading-[1.9]">
            <p>{t.about.storyP1}</p>
            <p>{t.about.storyP2}</p>
          </div>
        </div>

        {/* Three Editorial Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-12 border-t border-[#F5EEE8]/10">
          {t.about.pillars.map((pillar, idx) => (
            <div key={pillar.title} className="space-y-3">
              <p className="text-xs text-[#9B1235] tabular-nums">0{idx + 1}</p>
              <h3 className="font-editorial text-2xl text-[#F5EEE8]">{pillar.title}</h3>
              <p className="text-sm text-[#C9B8AB] leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        {/* Owner-provided Atmospheric Motifs (explicitly aesthetic references, NOT book covers) */}
        <div className="pt-16 border-t border-[#F5EEE8]/10 space-y-10">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">
              {t.about.motifsEyebrow}
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl text-[#F5EEE8]">
              {t.about.motifsTitle}
            </h2>
            <p className="text-sm text-[#C9B8AB] leading-relaxed">
              {t.about.motifsNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-6 bg-[#191416] border border-[#F5EEE8]/10 overflow-hidden aspect-[16/10] md:aspect-auto">
              <img
                src={NOCTERA_MOTIFS.crimsonRaven}
                alt="NOCTERA nocturnal crimson moon and raven aesthetic motif"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-3 bg-[#090708] border border-[#F5EEE8]/10 p-6 flex items-center justify-center aspect-square">
              <img
                src={NOCTERA_MOTIFS.crimsonCross}
                alt="NOCTERA ornate burgundy filigree emblem"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="md:col-span-3 bg-[#090708] border border-[#F5EEE8]/10 p-6 flex items-center justify-center aspect-square">
              <img
                src={NOCTERA_MOTIFS.crimsonSigil}
                alt="NOCTERA crimson geometric sigil motif"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
