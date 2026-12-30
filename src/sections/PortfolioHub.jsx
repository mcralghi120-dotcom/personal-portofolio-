import EditableText from '../components/EditableText.jsx';
import CollectionView from '../components/CollectionView.jsx';
import ProfilePanel from './ProfilePanel.jsx';
import ProjectPanel from './ProjectPanel.jsx';
import AchievementPanel from './AchievementPanel.jsx';
import ReviewsPanel from './ReviewsPanel.jsx';
import { TABS } from '../lib/constants.js';

const TAB_COLLECTIONS = {
  work: 'works',
  sekolah: 'sekolah',
  organisasi: 'organisasi',
  skills: 'skills',
  wishlist: 'wishlists',
};

export default function PortfolioHub({
  admin,
  data,
  activeTab,
  projectTab,
  onSelectTab,
  onSelectProjectTab,
  onUpdateText,
  onEditCv,
  notify,
  onSubmitReview,
  onToggleReview,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onMoveEntry,
  onOpenEntry,
}) {
  const renderPanel = () => {
    if (activeTab === 'profile') {
      return (
        <ProfilePanel
          admin={admin}
          hero={data.hero}
          texts={data.texts}
          cvUrl={data.cvUrl}
          profileLinks={data.profileLinks}
          onUpdateText={onUpdateText}
          onEditCv={onEditCv}
          onAddEntry={onAddEntry}
          onEditEntry={onEditEntry}
          onDeleteEntry={onDeleteEntry}
          onOpenEntry={onOpenEntry}
        />
      );
    }

    if (activeTab === 'project') {
      return (
        <ProjectPanel
          admin={admin}
          projectTab={projectTab}
          films={data.films}
          creativeVideos={data.creativeVideos}
          news={data.news}
          onSelectProjectTab={onSelectProjectTab}
          onAddEntry={onAddEntry}
          onEditEntry={onEditEntry}
          onDeleteEntry={onDeleteEntry}
          onOpenEntry={onOpenEntry}
        />
      );
    }

    if (activeTab === 'achievement') {
      return (
        <AchievementPanel
          admin={admin}
          achievements={data.achievements}
          onAddEntry={onAddEntry}
          onEditEntry={onEditEntry}
          onDeleteEntry={onDeleteEntry}
          onOpenEntry={onOpenEntry}
        />
      );
    }

    const collection = TAB_COLLECTIONS[activeTab];
    if (collection) {
      return (
        <CollectionView
          collection={collection}
          items={data[collection] || []}
          admin={admin}
          onAdd={onAddEntry}
          onEdit={onEditEntry}
          onDelete={onDeleteEntry}
          onMove={onMoveEntry}
          onOpen={onOpenEntry}
        />
      );
    }

    return (
      <ReviewsPanel
        admin={admin}
        reviews={data.reviews || []}
        notify={notify}
        onSubmitReview={onSubmitReview}
        onToggleReview={onToggleReview}
        onEditEntry={onEditEntry}
        onDeleteEntry={onDeleteEntry}
      />
    );
  };

  return (
    <section id="portfolio-hub" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <EditableText value={data.texts.hubEyebrow} enabled={admin} onSave={(value) => onUpdateText('hubEyebrow', value)} className="block text-xs uppercase tracking-[0.24em] text-emeraldLux-400 font-semibold" />
          <EditableText value={data.texts.hubTitle} enabled={admin} onSave={(value) => onUpdateText('hubTitle', value)} as="h2" className="font-syne font-bold text-3xl sm:text-4xl text-white tracking-tight mt-1" />
          <p className="text-sm text-[#A1A1AA] mt-2">
            <EditableText value={data.texts.profileSummary} enabled={admin} onSave={(value) => onUpdateText('profileSummary', value)} />
          </p>
        </div>
        <a href="#portfolio-hub" onClick={() => onSelectTab(activeTab)} className="text-xs text-emeraldLux-400">Salin / buka link #{activeTab}</a>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => onSelectTab(id)} className={`whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold ${activeTab === id ? 'bg-emeraldLux-500 text-obsidian' : 'bg-card border border-line text-[#A1A1AA] hover:text-white'}`}>{label}</button>
        ))}
      </div>
      {renderPanel()}
    </section>
  );
}
