import AdminButton from '../components/AdminButton.jsx';
import CollectionView from '../components/CollectionView.jsx';
import EditableText from '../components/EditableText.jsx';
import { imageError } from '../lib/storage.js';

export default function ProfilePanel({
  admin,
  hero,
  texts,
  cvUrl,
  profileLinks,
  onUpdateText,
  onEditCv,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onOpenEntry,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <section className="lg:col-span-5 lux-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-4">
          <img
            src={hero.portraitUrl}
            alt="Avatar"
            className="w-16 h-16 rounded-2xl object-cover object-top border border-line bg-obsidian shrink-0"
            onError={(event) => imageError(event, 'BA')}
          />
          <div className="min-w-0">
            <EditableText value={texts.fullName} enabled={admin} onSave={(value) => onUpdateText('fullName', value)} as="h3" className="text-base font-bold text-white truncate" />
            <div className="text-xs font-semibold text-emeraldLux-400">@bangAlghi • Semarang</div>
            <div className="text-[11px] text-[#A1A1AA] mt-0.5">D4 Manajemen Bisnis Internasional, Polines</div>
          </div>
        </div>
        <EditableText value={texts.profileSummary} enabled={admin} onSave={(value) => onUpdateText('profileSummary', value)} as="p" className="text-sm text-[#A1A1AA] leading-relaxed" />
        <div className="p-4 rounded-xl bg-obsidian border border-line flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white">Curriculum Vitae (PDF)</div>
            <div className="text-[11px] text-[#A1A1AA]">Versi terbaru siap diunduh</div>
          </div>
          <div className="flex gap-2">
            <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-emeraldLux-500 text-obsidian text-xs font-bold">Buka</a>
            {admin && <AdminButton onClick={onEditCv}>Edit CV</AdminButton>}
          </div>
        </div>
      </section>
      <section className="lg:col-span-7">
        <CollectionView
          collection="profileLinks"
          items={profileLinks || []}
          admin={admin}
          columns="sm:grid-cols-2"
          onAdd={onAddEntry}
          onEdit={onEditEntry}
          onDelete={onDeleteEntry}
          onOpen={onOpenEntry}
        />
      </section>
    </div>
  );
}
