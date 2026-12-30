import AdminButton from './AdminButton.jsx';
import CreativeVideoPreview from './CreativeVideoPreview.jsx';
import { COLLECTIONS } from '../lib/constants.js';
import { getSafeExternalUrl } from '../lib/media.js';
import { imageError, itemSubtitle, itemTitle } from '../lib/storage.js';

export default function CollectionView({
  collection,
  items,
  admin,
  columns = 'md:grid-cols-2',
  onAdd,
  onEdit,
  onDelete,
  onMove,
  onOpen,
}) {
  return (
    <div className="space-y-4">
      {admin && (
        <div className="flex justify-end">
          <AdminButton onClick={() => onAdd(collection)}>+ Tambah {COLLECTIONS[collection].title}</AdminButton>
        </div>
      )}
      {items.length === 0 ? (
        <div className="lux-card rounded-2xl p-8 text-center text-[#A1A1AA]">Belum ada data.</div>
      ) : (
        <div className={`grid grid-cols-1 ${columns} gap-4`}>
          {items.map((item) => {
            const title = itemTitle(item, collection);
            const photo = collection === 'films' ? item.posterUrl || item.photos?.[0] : item.photos?.[0];
            const safeProfileUrl = getSafeExternalUrl(item.url);
            const directProfileLink = collection === 'profileLinks' && !admin && safeProfileUrl;
            const Card = directProfileLink ? 'a' : 'article';
            return (
              <Card
                key={item.id}
                {...(directProfileLink
                  ? { href: safeProfileUrl, target: '_blank', rel: 'noopener noreferrer' }
                  : { role: 'button', tabIndex: 0 })}
                className="lux-card rounded-2xl overflow-hidden group"
                onClick={directProfileLink ? undefined : () => onOpen(collection, item)}
                onKeyDown={directProfileLink ? undefined : (event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(collection, item);
                  }
                }}
              >
                {collection === 'creativeVideos' && item.videoUrl ? (
                  <CreativeVideoPreview item={item} />
                ) : photo ? (
                  <img
                    src={photo}
                    alt={title}
                    className="w-full aspect-[16/9] object-cover bg-obsidian"
                    onError={(event) => imageError(event, title)}
                  />
                ) : collection === 'skills' ? (
                  <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-emeraldLux-500/15 to-card">
                    {item.iconUrl
                      ? <img src={item.iconUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                      : <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emeraldLux-500/40 bg-obsidian/80 text-3xl text-emeraldLux-400">{item.icon || '◆'}</span>}
                  </div>
                ) : null}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {collection === 'profileLinks' && (
                        <div className="mb-2 flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-line bg-obsidian text-emeraldLux-400">
                          {item.iconUrl ? <img src={item.iconUrl} alt="" className="h-full w-full object-cover" /> : item.icon || '↗'}
                        </div>
                      )}
                      <h3 className="font-syne font-bold text-white text-lg">{title}</h3>
                      {itemSubtitle(item) && <p className="text-xs text-emeraldLux-400 mt-1">{itemSubtitle(item)}</p>}
                    </div>
                    {collection === 'wishlists' && (
                      <span className="text-xs text-champagne-400">{item.progress || 0}%</span>
                    )}
                    {collection === 'skills' && (
                      <span className="text-xs text-champagne-400">
                        {Math.max(1, Math.min(10, Number(item.level) || 5))}/10 · {Number(item.level) >= 9 ? 'Expert' : Number(item.level) >= 7 ? 'Mahir' : Number(item.level) >= 4 ? 'Menengah' : 'Pemula'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#A1A1AA] mt-3 line-clamp-3 whitespace-pre-line">
                    {item.description || item.notes || item.handle || item.level || 'Buka untuk melihat detail.'}
                  </p>
                  {collection === 'wishlists' && (
                    <div className="mt-4 h-1.5 rounded-full bg-line overflow-hidden">
                      <div className="h-full bg-emeraldLux-500" style={{ width: `${Math.min(100, Math.max(0, Number(item.progress) || 0))}%` }} />
                    </div>
                  )}
                  {admin && (
                    <div className="flex gap-2 mt-4" onClick={(event) => event.stopPropagation()}>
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
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
