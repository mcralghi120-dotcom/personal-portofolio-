import { useRef } from 'react';
import AdminButton from './AdminButton.jsx';
import CreativeVideoPreview from './CreativeVideoPreview.jsx';
import { COLLECTIONS } from '../lib/constants.js';
import { getMediaAspectRatio, getSafeExternalUrl, getYouTubeThumbnail } from '../lib/media.js';
import { imageError, itemSubtitle, itemTitle } from '../lib/storage.js';

function profileBadge(item) {
  const identity = `${item.platform || ''} ${item.url || ''} ${item.icon || ''}`.toLowerCase();
  if (identity.includes('instagram') || identity.includes('tagra')) return 'IG';
  if (identity.includes('linkedin') || identity.includes('ked')) return 'IN';
  if (identity.includes('tiktok') || identity.includes('vide')) return 'TT';
  if (identity.includes('youtube') || identity.includes('utub')) return 'YT';
  if (identity.includes('mailto:') || identity.includes('email') || identity.includes('mail')) return '@';
  return (item.platform || item.icon || '↗')
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function CollectionView({
  collection,
  items,
  admin,
  onAdd,
  onEdit,
  onDelete,
  onMove,
  onOpen,
}) {
  const isCreativeVideoCollection = collection === 'creativeVideos';
  const isCarousel = collection !== 'skills' && collection !== 'profileLinks';
  const carouselRef = useRef(null);
  const gridClass = collection === 'skills'
    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
    : collection === 'profileLinks'
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
      : 'flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2';

  const scrollCarousel = (direction) => {
    const track = carouselRef.current;
    const firstCard = track?.firstElementChild;
    if (!track || !firstCard) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (firstCard.getBoundingClientRect().width + gap), behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      {(admin || (isCarousel && items.length > 1)) && (
        <div className="flex items-center justify-between gap-3">
          {admin
            ? <AdminButton onClick={() => onAdd(collection)}>+ Tambah {COLLECTIONS[collection].title}</AdminButton>
            : <span />}
          {isCarousel && items.length > 1 && (
            <div className="flex gap-2">
              <button type="button" onClick={() => scrollCarousel(-1)} aria-label={`${COLLECTIONS[collection].title} sebelumnya`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-elevated text-white hover:border-emeraldLux-500">←</button>
              <button type="button" onClick={() => scrollCarousel(1)} aria-label={`${COLLECTIONS[collection].title} berikutnya`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-elevated text-white hover:border-emeraldLux-500">→</button>
            </div>
          )}
        </div>
      )}
      {items.length === 0 ? (
        <div className="lux-card rounded-2xl p-8 text-center text-[#A1A1AA]">Belum ada data.</div>
      ) : (
        <div ref={isCarousel ? carouselRef : undefined} className={gridClass} role={isCarousel ? 'region' : undefined} aria-label={isCarousel ? `${COLLECTIONS[collection].title} - daftar` : undefined}>
          {items.map((item) => {
            const title = itemTitle(item, collection);
            const projectAspectRatio = isCreativeVideoCollection
              ? getMediaAspectRatio(item.videoUrl || item.url, item.aspectRatio)
              : '16 / 9';
            const [ratioWidth, ratioHeight] = projectAspectRatio.split('/').map(Number);
            const projectCardMaxHeight = ratioWidth < ratioHeight ? 360 : 240;
            const projectCardWidth = Math.round(projectCardMaxHeight * ratioWidth / ratioHeight);
            const photo = collection === 'skills' || collection === 'profileLinks'
              ? ''
              : collection === 'films'
                ? item.posterUrl || item.photos?.[0] || getYouTubeThumbnail(item.videoUrl)
                : item.photos?.[0];
            const skillLevel = Math.max(1, Math.min(10, Number(item.level) || 5));
            const skillLabel = skillLevel >= 9 ? 'Expert' : skillLevel >= 7 ? 'Mahir' : skillLevel >= 4 ? 'Menengah' : 'Pemula';
            const safeProfileUrl = getSafeExternalUrl(item.url);
            const directProfileLink = collection === 'profileLinks' && !admin && safeProfileUrl;
            const Card = directProfileLink ? 'a' : 'article';
            return (
              <Card
                key={item.id}
                {...(directProfileLink
                  ? { href: safeProfileUrl, target: '_blank', rel: 'noopener noreferrer' }
                  : { role: 'button', tabIndex: 0 })}
                className={`lux-card rounded-2xl overflow-hidden group ${isCarousel && !isCreativeVideoCollection ? 'collection-carousel-card snap-start' : ''} ${isCreativeVideoCollection ? 'creative-video-carousel-card snap-start relative bg-black' : ''}`}
                style={isCreativeVideoCollection
                  ? { aspectRatio: projectAspectRatio, width: `min(100%, ${projectCardWidth}px)` }
                  : undefined}
                onClick={directProfileLink ? undefined : () => onOpen(collection, item)}
                onKeyDown={directProfileLink ? undefined : (event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(collection, item);
                  }
                }}
              >
                {isCreativeVideoCollection ? (
                  <div className="absolute inset-0 overflow-hidden rounded-2xl bg-black">
                    {item.videoUrl ? (
                      <CreativeVideoPreview item={item} compact />
                    ) : null}
                  </div>
                ) : collection === 'profileLinks' ? (
                  <div className="flex items-center gap-3 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-obsidian text-xs font-bold tracking-wide text-emeraldLux-400">
                      {item.iconUrl
                        ? <img src={item.iconUrl} alt="" className="h-full w-full object-cover" />
                        : <span aria-hidden="true">{profileBadge(item)}</span>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-syne text-sm font-bold text-white">{title}</h3>
                      {item.handle && <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">{item.handle}</p>}
                    </div>
                    {!admin && <span aria-hidden="true" className="shrink-0 text-xs text-emeraldLux-400">↗</span>}
                  </div>
                ) : collection === 'skills' ? (
                  <div className="flex items-center gap-3 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-obsidian text-xl text-emeraldLux-400">
                      {item.iconUrl
                        ? <img src={item.iconUrl} alt="" className="h-full w-full object-cover" />
                        : <span className="max-w-full truncate px-1 text-center text-sm">{item.icon || '◆'}</span>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <h3 className="truncate font-syne text-base font-bold text-white">{title}</h3>
                        <span className="whitespace-nowrap text-xs text-champagne-400">{skillLevel}/10 · {skillLabel}</span>
                      </div>
                      {item.category && <p className="mt-1 truncate text-xs text-emeraldLux-400">{item.category}</p>}
                    </div>
                  </div>
                ) : photo ? (
                  <img
                    src={photo}
                    alt={title}
                    className="aspect-[16/9] max-h-44 w-full object-cover bg-obsidian"
                    onError={(event) => imageError(event, title)}
                  />
                ) : null}
                {isCreativeVideoCollection ? (
                  <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-3 pt-10">
                    <h3 className="line-clamp-2 font-syne text-sm font-bold text-white sm:text-base">{title}</h3>
                    {itemSubtitle(item) && <p className="mt-1 line-clamp-2 text-[11px] text-emeraldLux-400 sm:text-xs">{itemSubtitle(item)}</p>}
                    {admin && (
                      <div className="mt-2 flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
                        <AdminButton onClick={() => onEdit(collection, item)}>Edit item</AdminButton>
                        <AdminButton danger onClick={() => onDelete(collection, item)}>Hapus</AdminButton>
                      </div>
                    )}
                  </div>
                ) : collection !== 'skills' && collection !== 'profileLinks' && <div className="p-3 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-syne font-bold text-white text-base sm:text-lg">{title}</h3>
                      {itemSubtitle(item) && <p className="mt-0.5 text-xs text-emeraldLux-400 sm:mt-1">{itemSubtitle(item)}</p>}
                    </div>
                    {collection === 'wishlists' && (
                      <span className="text-xs text-champagne-400">{item.progress || 0}%</span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs text-[#A1A1AA] sm:mt-3 sm:line-clamp-3 sm:text-sm">
                    {item.description || item.notes || item.handle || item.level || 'Buka untuk melihat detail.'}
                  </p>
                  {collection === 'wishlists' && (
                    <div className="mt-4 h-1.5 rounded-full bg-line overflow-hidden">
                      <div className="h-full bg-emeraldLux-500" style={{ width: `${Math.min(100, Math.max(0, Number(item.progress) || 0))}%` }} />
                    </div>
                  )}
                  {admin && (
                    <div className="mt-3 flex flex-wrap gap-2 sm:mt-4" onClick={(event) => event.stopPropagation()}>
                      <AdminButton onClick={() => onEdit(collection, item)}>Edit item</AdminButton>
                      {collection === 'skills' && (
                        <>
                          <AdminButton onClick={() => onMove?.(collection, item, -1)} aria-label={`Pindahkan ${title} ke atas`}>↑</AdminButton>
                          <AdminButton onClick={() => onMove?.(collection, item, 1)} aria-label={`Pindahkan ${title} ke bawah`}>↓</AdminButton>
                        </>
                      )}
                      <AdminButton danger onClick={() => onDelete(collection, item)}>Hapus</AdminButton>
                    </div>
                  )}
                </div>}
                {collection === 'skills' && admin && (
                  <div className="flex flex-wrap gap-2 px-4 pb-4" onClick={(event) => event.stopPropagation()}>
                    <AdminButton onClick={() => onEdit(collection, item)}>Edit item</AdminButton>
                    <AdminButton onClick={() => onMove?.(collection, item, -1)} aria-label={`Pindahkan ${title} ke atas`}>↑</AdminButton>
                    <AdminButton onClick={() => onMove?.(collection, item, 1)} aria-label={`Pindahkan ${title} ke bawah`}>↓</AdminButton>
                    <AdminButton danger onClick={() => onDelete(collection, item)}>Hapus</AdminButton>
                  </div>
                )}
                {collection === 'profileLinks' && admin && (
                  <div className="flex gap-2 px-3.5 pb-3.5" onClick={(event) => event.stopPropagation()}>
                    <AdminButton onClick={() => onEdit(collection, item)}>Edit item</AdminButton>
                    <AdminButton danger onClick={() => onDelete(collection, item)}>Hapus</AdminButton>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
