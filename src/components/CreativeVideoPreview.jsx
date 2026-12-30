import { useEffect, useRef, useState } from 'react';
import { getEmbedUrl, getMediaAspectRatio, isDirectVideoUrl } from '../lib/media.js';

export default function CreativeVideoPreview({ item, compact = false }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const embedUrl = getEmbedUrl(item.videoUrl, { autoplay: true, muted: true });
  const aspectRatio = getMediaAspectRatio(item.videoUrl, item.aspectRatio);
  const [ratioWidth, ratioHeight] = aspectRatio.split('/').map(Number);
  const previewMaxHeight = ratioWidth < ratioHeight ? 280 : 224;
  const previewMaxWidth = Math.round(previewMaxHeight * ratioWidth / ratioHeight);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = Boolean(entries[0]?.isIntersecting);
      setIsVisible(visible);
      if (!isDirectVideoUrl(item.videoUrl) || !videoRef.current) return;
      if (visible) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }, { threshold: 0.35 });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [item.videoUrl]);

  const toggleAudio = (event) => {
    event.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) video.play().catch((error) => console.warn('Pemutaran video membutuhkan interaksi pengguna:', error));
  };

  if (!item.videoUrl) return null;
  return (
    <div
      ref={containerRef}
      className={compact ? 'absolute inset-0 overflow-hidden bg-black' : 'relative mx-auto overflow-hidden bg-black'}
      style={compact ? undefined : { aspectRatio, width: `min(100%, ${previewMaxWidth}px)` }}
    >
      {isDirectVideoUrl(item.videoUrl) ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          muted={muted}
          loop
          playsInline
          autoPlay={isVisible}
          preload="metadata"
          className="h-full w-full object-contain"
          onLoadedMetadata={(event) => {
            if (!item.aspectRatio || item.aspectRatio === 'auto') {
              containerRef.current?.style.setProperty('aspect-ratio', `${event.currentTarget.videoWidth} / ${event.currentTarget.videoHeight}`);
            }
          }}
          onClick={toggleAudio}
        />
      ) : embedUrl ? (
        <iframe
          title={`Preview ${item.title || 'video kreatif'}`}
          src={isVisible ? embedUrl : undefined}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      ) : (
        <a href={item.videoUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()} className="flex h-full items-center justify-center text-sm text-emeraldLux-400 underline">
          Buka video
        </a>
      )}
      {isDirectVideoUrl(item.videoUrl) && (
        <button type="button" onClick={toggleAudio} className={`absolute ${compact ? 'right-2 top-2' : 'bottom-3 right-3'} rounded-lg bg-black/75 px-3 py-2 text-xs font-semibold text-white`}>
          {muted ? 'Aktifkan suara' : 'Matikan suara'}
        </button>
      )}
    </div>
  );
}
