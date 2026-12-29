import AdminButton from './AdminButton.jsx';
import { COLLECTIONS } from '../lib/constants.js';
import { imageError, itemSubtitle, itemTitle } from '../lib/storage.js';

export default function CollectionView({
  collection,
  items,
  admin,
  columns = 'md:grid-cols-2',
  onAdd,
  onEdit,
  onDelete,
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
            const photo = item.photos?.[0];
            return (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                className="lux-card rounded-2xl overflow-hidden group"
                onClick={() => onOpen(collection, item)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(collection, item);
                  }
                }}
              >
                {photo && (
                  <img
                    src={photo}
                    alt={title}
                    className="w-full aspect-[16/9] object-cover bg-obsidian"
                    onError={(event) => imageError(event, title)}
                  />
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-syne font-bold text-white text-lg">{title}</h3>
                      {itemSubtitle(item) && <p className="text-xs text-emeraldLux-400 mt-1">{itemSubtitle(item)}</p>}
                    </div>
                    {collection === 'wishlists' && (
                      <span className="text-xs text-champagne-400">{item.progress || 0}%</span>
                    )}
                  </div>
                  <p className="text-sm text-[#A1A1AA] mt-3 line-clamp-3 whitespace-pre-line">
                    {item.description || item.notes || item.handle || 'Buka untuk melihat detail.'}
                  </p>
                  {collection === 'wishlists' && (
                    <div className="mt-4 h-1.5 rounded-full bg-line overflow-hidden">
                      <div className="h-full bg-emeraldLux-500" style={{ width: `${Math.min(100, Math.max(0, Number(item.progress) || 0))}%` }} />
                    </div>
                  )}
                  {admin && (
                    <div className="flex gap-2 mt-4" onClick={(event) => event.stopPropagation()}>
                      <AdminButton onClick={() => onEdit(collection, item)}>{collection === 'achievements' ? 'Edit item' : 'Edit JSON'}</AdminButton>
                      <AdminButton danger onClick={() => onDelete(collection, item)}>Hapus</AdminButton>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
