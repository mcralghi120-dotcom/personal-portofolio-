import CollectionView from '../components/CollectionView.jsx';

const PROJECT_TABS = [
  ['film', 'Film'],
  ['video-kreatif', 'Video Kreatif'],
  ['news', 'Dokumentasi'],
];

export default function ProjectPanel({
  admin,
  projectTab,
  films,
  creativeVideos,
  news,
  onSelectProjectTab,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onOpenEntry,
}) {
  const collections = {
    film: ['films', films],
    'video-kreatif': ['creativeVideos', creativeVideos],
    news: ['news', news],
  };
  const [collection, items] = collections[projectTab] || collections.film;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {PROJECT_TABS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => onSelectProjectTab(id)} className={`px-4 py-2 rounded-xl text-sm font-semibold ${projectTab === id ? 'bg-emeraldLux-500 text-obsidian' : 'bg-card border border-line text-[#A1A1AA]'}`}>{label}</button>
        ))}
      </div>
      <CollectionView
        collection={collection}
        items={items || []}
        admin={admin}
        onAdd={onAddEntry}
        onEdit={onEditEntry}
        onDelete={onDeleteEntry}
        onOpen={onOpenEntry}
      />
    </div>
  );
}
