import { useState } from 'react';
import CollectionView from '../components/CollectionView.jsx';

export default function AchievementPanel({ admin, achievements, onAddEntry, onEditEntry, onDeleteEntry, onOpenEntry }) {
  const [achievementFilter, setAchievementFilter] = useState('Semua');
  const list = achievements || [];
  const categories = ['Semua', ...new Set(list.map((item) => item.category).filter(Boolean))];
  const filtered = achievementFilter === 'Semua'
    ? list
    : list.filter((item) => item.category === achievementFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button key={category} type="button" onClick={() => setAchievementFilter(category)} className={`px-3 py-1.5 rounded-lg text-xs ${achievementFilter === category ? 'bg-emeraldLux-500 text-obsidian' : 'bg-card border border-line text-[#A1A1AA]'}`}>{category}</button>
        ))}
      </div>
      <CollectionView
        collection="achievements"
        items={filtered}
        admin={admin}
        onAdd={onAddEntry}
        onEdit={onEditEntry}
        onDelete={onDeleteEntry}
        onOpen={onOpenEntry}
      />
    </div>
  );
}
