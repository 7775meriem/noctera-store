import { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NOCTERA_BACKGROUNDS } from '../lib/assets';

export function ContactPage() {
  const { t, telegramHandle } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`@${telegramHandle}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="w-full bg-[#100D0F] min-h-[75vh]">
      <section className="relative overflow-hidden border-b border-[#F5EEE8]/10 bg-[#191416]">
        <img
          src={NOCTERA_BACKGROUNDS.contactShadow}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#100D0F]/92 via-[#100D0F]/72 to-[#100D0F]/45 rtl:bg-gradient-to-l"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 md:px-10 py-20 md:py-28">
          <div className="max-w-2xl space-y-5">
            <p className="text-xs tracking-[0.2em] text-[#C9B8AB]">
              {t.contact.eyebrow}
            </p>
            <h1 className="font-editorial text-4xl md:text-6xl font-normal text-[#F5EEE8]">
              {t.contact.title}
            </h1>
            <p className="text-base text-[#C9B8AB] leading-relaxed">
              {t.contact.subtitle}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 md:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Official Telegram card */}
          <div className="lg:col-span-6 bg-[#191416] border border-[#F5EEE8]/12 p-8 md:p-12 space-y-6">
            <p className="text-xs tracking-[0.18em] text-[#C9B8AB]">
              {t.contact.telegramLabel}
            </p>
            <p className="font-editorial text-4xl md:text-5xl text-[#F5EEE8] tracking-wide">
              @{telegramHandle}
            </p>
            <p className="text-sm text-[#C9B8AB] break-all">
              https://t.me/{telegramHandle}
            </p>

            <div className="pt-4 flex flex-wrap gap-3">
              <a
                href={`https://t.me/${telegramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#720D27] hover:bg-[#9B1235] text-sm font-medium text-[#F5EEE8] transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{t.contact.openTelegram}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#F5EEE8]/25 hover:border-[#F5EEE8]/60 text-sm text-[#F5EEE8] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.copyHandle}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Three-step ordering explanation */}
          <div className="lg:col-span-6 space-y-8 lg:ps-6">
            <h2 className="font-editorial text-3xl text-[#F5EEE8]">
              {t.contact.noteHeading}
            </h2>
            <div className="divide-y divide-[#F5EEE8]/10 border-y border-[#F5EEE8]/10">
              {t.contact.steps.map((step) => (
                <div key={step.title} className="py-6 space-y-2">
                  <h3 className="font-editorial text-2xl text-[#F5EEE8]">{step.title}</h3>
                  <p className="text-sm text-[#C9B8AB] leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
