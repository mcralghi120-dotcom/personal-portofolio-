import { useEffect, useRef, useState } from 'react';
import EditableText from '../components/EditableText.jsx';
import CollectionView from '../components/CollectionView.jsx';
import ProfilePanel from './ProfilePanel.jsx';
import ProjectPanel from './ProjectPanel.jsx';
import AchievementPanel from './AchievementPanel.jsx';
import { TABS } from '../lib/constants.js';

const TAB_COLLECTIONS = {
  work: 'works',
  sekolah: 'sekolah',
  organisasi: 'organisasi',
  skills: 'skills',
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
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onMoveEntry,
  onOpenEntry,
}) {
  const tabsRef = useRef(null);
  const tabButtons = useRef({});
  const hintTimers = useRef([]);
  const autoHinting = useRef(false);
  const hintStopped = useRef(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const stopPeekHint = () => {
    hintStopped.current = true;
    autoHinting.current = false;
    hintTimers.current.forEach((timer) => window.clearTimeout(timer));
    hintTimers.current = [];
  };

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return undefined;
    const measure = () => setHasOverflow(tabs.scrollWidth > tabs.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tabs);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const activeButton = tabButtons.current[activeTab];
    if (activeButton) activeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeTab]);

  useEffect(() => {
    if (!hasOverflow || hintStopped.current || !tabsRef.current) return undefined;
    const tabs = tabsRef.current;
    autoHinting.current = true;
    hintTimers.current = [
      window.setTimeout(() => tabs.scrollBy({ left: 28, behavior: 'smooth' }), 650),
      window.setTimeout(() => tabs.scrollTo({ left: 0, behavior: 'smooth' }), 1250),
      window.setTimeout(() => { autoHinting.current = false; }, 1800),
    ];
    return () => {
      hintTimers.current.forEach((timer) => window.clearTimeout(timer));
      hintTimers.current = [];
      autoHinting.current = false;
    };
  }, [hasOverflow]);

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

    if (activeTab === 'wishlist' && admin) {
      return (
        <CollectionView
          collection="wishlists"
          items={data.wishlists || []}
          admin={admin}
          onAdd={onAddEntry}
          onEdit={onEditEntry}
          onDelete={onDeleteEntry}
          onMove={onMoveEntry}
          onOpen={onOpenEntry}
        />
      );
    }

    return null;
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
        {activeTab !== 'wishlist' && (
          <a href="#portfolio-hub" onClick={() => onSelectTab(activeTab)} className="text-xs text-emeraldLux-400">Salin / buka link #{activeTab}</a>
        )}
      </div>
      <div className={`relative mb-5 ${hasOverflow ? 'tabs-overflow' : ''}`}>
        <div
          ref={tabsRef}
          className="flex gap-2 overflow-x-auto no-scrollbar pb-3"
          onPointerEnter={stopPeekHint}
          onPointerDown={stopPeekHint}
          onTouchStart={stopPeekHint}
          onWheel={stopPeekHint}
          onKeyDown={stopPeekHint}
          onScroll={() => { if (!autoHinting.current) stopPeekHint(); }}
          aria-label="Portfolio sections"
        >
        {TABS.map(([id, label]) => (
          <button
            key={id}
            ref={(element) => { tabButtons.current[id] = element; }}
            type="button"
            onClick={() => onSelectTab(id)}
            className={`whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold ${activeTab === id ? 'bg-emeraldLux-500 text-obsidian' : 'bg-card border border-line text-[#A1A1AA] hover:text-white'}`}
          >
            {label}
          </button>
        ))}
        </div>
        {hasOverflow && (
          <>
            <span className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-obsidian to-transparent" aria-hidden="true" />
            <span className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-obsidian to-transparent" aria-hidden="true" />
          </>
        )}
      </div>
      {renderPanel()}
    </section>
  );
}
