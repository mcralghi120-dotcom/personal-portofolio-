import { useRef, useState } from 'react';
import { getEmbedUrl, getMediaAspectRatio, getSafeExternalUrl, getYouTubeThumbnail, isDirectVideoUrl } from '../lib/media.js';
import { imageError } from '../lib/storage.js';

function getSlides(item, collection) {
  const slides = [];
  const photos = Array.isArray(item.photos) ? item.photos : [];
  const poster = collection === 'films' ? item.posterUrl || photos[0] || getYouTubeThumbnail(item.videoUrl) : '';

  if (poster) slides.push({ type: 'image', url: poster, label: 'Poster / banner utama' });
  const videoUrls = [
    ...(item.clips || []).map((clip) => clip.url).filter(Boolean),
    item.videoUrl,
  ].filter((url, index, urls) => url && urls.indexOf(url) === index);
  if (collection === 'creativeVideos' && item.videoUrl) {
    slides.push({ type: 'video', url: item.videoUrl, label: 'Video utama' });
  }

  photos.forEach((url, index) => {
    if (collection === 'films' && index === 0 && !item.posterUrl) return;
    slides.push({ type: 'image', url, label: `Dokumentasi ${index + 1}` });
  });

  (item.attachments || []).forEach((attachment) => {
    if (attachment.url) slides.push({ ...attachment, label: attachment.label || 'Lampiran' });
  });

  videoUrls.forEach((url, index) => {
    if (!slides.some((slide) => slide.url === url)) {
      slides.push({ type: 'video', url, label: index ? `Video ${index + 1}` : 'Video proyek' });
    }
  });

  if (item.link && !slides.some((slide) => slide.url === item.link)) {
    slides.push({ type: 'link', url: item.link, label: 'Tautan terkait' });
  }

  return slides;
}

function SlideContent({ slide, autoplay, startUnmuted, title, aspectRatio, autoAspect }) {
  const [muted, setMuted] = useState(autoplay && !startUnmuted);
  const videoRef = useRef(null);
  const shouldAutoplay = autoplay || startUnmuted;
  const embedUrl = getEmbedUrl(slide.url, { autoplay: shouldAutoplay, muted: muted });
  const externalUrl = getSafeExternalUrl(slide.url);
  if (slide.type === 'image') {
    return <img src={slide.url} alt={slide.label} className="w-full max-h-[65vh] object-contain bg-black" onError={(event) => imageError(event, title)} />;
  }
  if (slide.type === 'video' && isDirectVideoUrl(slide.url)) {
    return (
      <div className="relative" style={{ aspectRatio }}>
        <video
          key={slide.url}
          ref={videoRef}
          src={slide.url}
          controls
          playsInline
          autoPlay={shouldAutoplay}
          muted={muted}
          className="h-full w-full max-h-[65vh] bg-black object-contain"
          onLoadedMetadata={(event) => {
            if (autoAspect) event.currentTarget.parentElement.style.aspectRatio = `${event.currentTarget.videoWidth} / ${event.currentTarget.videoHeight}`;
          }}
        />
        {shouldAutoplay && (
          <button type="button" onClick={() => {
            const nextMuted = !muted;
            setMuted(nextMuted);
            if (videoRef.current) {
              videoRef.current.muted = nextMuted;
              if (!nextMuted) videoRef.current.play().catch((error) => console.warn('Pemutaran video membutuhkan interaksi pengguna:', error));
            }
          }} className="absolute bottom-4 right-4 rounded-lg bg-black/75 px-3 py-2 text-xs font-semibold text-white">
            {muted ? 'Aktifkan suara' : 'Matikan suara'}
          </button>
        )}
      </div>
    );
  }
  if (embedUrl) {
    return (
      <div className="space-y-2">
        <iframe
          title={slide.label}
          src={embedUrl}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          className="w-full rounded-xl bg-black"
          style={{ aspectRatio }}
        />
        <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-emeraldLux-400 underline">
          Buka di platform asal
        </a>
      </div>
    );
  }
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl bg-obsidian p-6 text-center">
      <span className="text-sm text-[#D4D4D8]">{slide.label}</span>
      {externalUrl && (
        <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emeraldLux-500 px-4 py-2 text-sm font-bold text-obsidian">
          Buka tautan
        </a>
      )}
    </div>
  );
}

export default function Carousel({ item, collection, startUnmuted = false }) {
  const slides = getSlides(item, collection);
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef(0);
  const activeSlide = slides[activeIndex];
  const aspectRatio = getMediaAspectRatio(activeSlide?.url, item.aspectRatio);

  if (!slides.length) {
    return <div className="rounded-xl border border-line bg-obsidian p-6 text-center text-sm text-[#A1A1AA]">Belum ada lampiran.</div>;
  }

  const move = (offset) => {
    setActiveIndex((current) => (current + offset + slides.length) % slides.length);
  };

  return (
    <div
      className="space-y-3"
      onTouchStart={(event) => { touchStart.current = event.changedTouches[0].clientX; }}
      onTouchEnd={(event) => {
        const distance = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(distance) > 48) move(distance < 0 ? 1 : -1);
      }}
      onWheel={(event) => {
        const distance = event.deltaX || (event.shiftKey ? event.deltaY : 0);
        if (Math.abs(distance) > 24) move(distance > 0 ? 1 : -1);
      }}
    >
      <div className="relative overflow-hidden rounded-xl border border-line bg-black">
        <SlideContent
          key={activeSlide.url}
          slide={activeSlide}
          autoplay={item.autoplay ?? ['films', 'creativeVideos'].includes(collection)}
          startUnmuted={startUnmuted}
          title={item.title || item.name || 'Portofolio'}
          aspectRatio={aspectRatio}
          autoAspect={!item.aspectRatio || item.aspectRatio === 'auto'}
        />
        {slides.length > 1 && (
          <>
            <button type="button" aria-label="Slide sebelumnya" onClick={() => move(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 px-3 py-2 text-white">‹</button>
            <button type="button" aria-label="Slide berikutnya" onClick={() => move(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 px-3 py-2 text-white">›</button>
          </>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#A1A1AA]">{activeSlide.label} · {activeIndex + 1}/{slides.length}</span>
        {slides.length > 1 && (
          <div className="flex gap-1.5" aria-label="Pilih slide">
            {slides.map((slide, index) => (
              <button
                key={`${slide.url}-${index}`}
                type="button"
                aria-label={`Buka slide ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 w-2.5 rounded-full ${index === activeIndex ? 'bg-emeraldLux-400' : 'bg-zinc-600'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
