import AdminButton from '../components/AdminButton.jsx';
import EditableText from '../components/EditableText.jsx';
import PortraitImage from '../components/PortraitImage.jsx';
import { imageError } from '../lib/storage.js';

export default function HeroSection({ admin, hero, texts, stats, cvUrl, onUpdateText, onEditHero, onEditTexts, onEditStats, onUpdateStat }) {
  const portraitMaskClass = hero.portraitMask === 'radial' ? 'hero-portrait-radial' : 'hero-portrait-mask';
  const portraitShapeClass = hero.portraitMask === 'round' ? 'rounded-full' : 'rounded-t-3xl';

  return (
    <section id="hero" className="relative pt-24 pb-14 sm:pt-28 sm:pb-20 overflow-hidden min-h-[88vh] flex flex-col justify-between">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img src={hero.bannerUrl} alt="Hero Banner" className="w-full h-full object-cover hero-banner-mask" style={{ opacity: hero.bannerOpacity, objectPosition: `50% ${hero.bannerPosY}%` }} onError={(event) => imageError(event, 'BANGALGHI PORTFOLIO')} />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian" style={{ opacity: hero.overlayOpacity ?? 1 }} />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/85 via-transparent to-obsidian/85" style={{ opacity: hero.overlayOpacity ?? 1 }} />
      </div>
      {admin && <div className="relative z-30 max-w-7xl mx-auto px-4 w-full flex justify-end"><AdminButton onClick={onEditHero}>Edit Hero Media</AdminButton></div>}
      <div className="absolute inset-x-0 top-20 sm:top-16 md:top-12 hidden md:flex justify-center overflow-hidden z-[1] pointer-events-none px-2">
        <EditableText value={texts.heroWordmark} enabled={admin} onSave={(value) => onUpdateText('heroWordmark', value)} as="h1" className="watermark-wordmark pointer-events-auto text-[24vw] sm:text-[21vw] lg:text-[260px] whitespace-nowrap leading-none text-center" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end w-full">
          <div className="order-0 text-center md:hidden">
            <EditableText value={texts.heroWordmark} enabled={admin} onSave={(value) => onUpdateText('heroWordmark', value)} as="h1" className="text-sm font-bold uppercase tracking-[0.3em] text-emeraldLux-400" />
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
            <PortraitImage
              src={hero.portraitUrl}
              alt="Pas Foto BangAlghi"
              className={`h-80 w-64 sm:h-[430px] sm:w-80 ${portraitMaskClass} ${portraitShapeClass}`}
              imageClassName={`object-cover object-top ${portraitMaskClass} ${portraitShapeClass}`}
              style={{ opacity: hero.portraitOpacity ?? 1 }}
            />
          </div>
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1 pb-2 lg:pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-elevated/85 border border-line text-xs font-medium text-emeraldLux-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emeraldLux-400" />
              <EditableText value={texts.heroGreeting} enabled={admin} onSave={(value) => onUpdateText('heroGreeting', value)} as="span" className="font-serif italic text-base tracking-wide text-white" />
            </div>
            <div>
              <EditableText value={texts.brandDisplay} enabled={admin} onSave={(value) => onUpdateText('brandDisplay', value)} as="div" className="font-syne font-extrabold text-5xl sm:text-6xl lg:text-[68px] tracking-tight text-white leading-[0.95]" />
              <EditableText value={texts.fullName} enabled={admin} onSave={(value) => onUpdateText('fullName', value)} as="h2" className="mt-2 text-lg sm:text-xl font-semibold text-[#F4F4F5] tracking-tight" />
              <EditableText value={texts.tagline} enabled={admin} onSave={(value) => onUpdateText('tagline', value)} as="p" className="mt-1 font-serif italic text-xl sm:text-2xl text-champagne-400" />
            </div>
            <EditableText value={texts.heroBio} enabled={admin} onSave={(value) => onUpdateText('heroBio', value)} as="p" className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed max-w-xl" />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href={cvUrl} target="_blank" rel="noreferrer" className="px-5 py-3 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Download CV</a>
              <a href="#portfolio-hub" className="px-5 py-3 rounded-xl bg-elevated/85 border border-line text-white font-semibold text-sm">Jelajahi Karya</a>
              {admin && <AdminButton onClick={onEditTexts}>Edit Teks</AdminButton>}
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <EditableText value={texts.statsSectionLabel} enabled={admin} onSave={(value) => onUpdateText('statsSectionLabel', value)} as="h2" className="text-xs uppercase tracking-[0.24em] text-emeraldLux-400 font-semibold" />
          {admin && <AdminButton onClick={onEditStats}>Edit Statistik</AdminButton>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <div key={`stat-${index}`} className="lux-card rounded-2xl p-4 sm:p-5">
              {admin ? (
                <div className="space-y-1">
                  <input aria-label="Nilai statistik" value={stat.value} onChange={(event) => onUpdateStat(index, 'value', event.target.value)} className="w-full bg-transparent font-display text-4xl text-emeraldLux-400" />
                  <input aria-label="Label statistik" value={stat.label} onChange={(event) => onUpdateStat(index, 'label', event.target.value)} className="w-full bg-transparent text-sm font-bold text-white" />
                  <input aria-label="Deskripsi statistik" value={stat.desc} onChange={(event) => onUpdateStat(index, 'desc', event.target.value)} className="w-full bg-transparent text-[11px] text-[#A1A1AA]" />
                </div>
              ) : (
                <>
                  <div className="font-display text-4xl sm:text-5xl text-emeraldLux-400">{stat.value}</div>
                  <div className="mt-2 text-xs sm:text-sm font-bold text-white">{stat.label}</div>
                  <div className="text-[11px] text-[#A1A1AA] mt-0.5">{stat.desc}</div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
