import { useCallback, useEffect, useRef, useState } from 'react';
import AdminButton from './components/AdminButton.jsx';
import AdminEditor from './components/AdminEditor.jsx';
import Carousel from './components/Carousel.jsx';
import EditableText from './components/EditableText.jsx';
import Modal from './components/Modal.jsx';
import HeroSection from './sections/HeroSection.jsx';
import AboutSection from './sections/AboutSection.jsx';
import PortfolioHub from './sections/PortfolioHub.jsx';
import ReviewsPanel from './sections/ReviewsPanel.jsx';
import { DEFAULT_DATA } from './data.js';
import {
  COLLECTIONS,
  TABS,
} from './lib/constants.js';
import {
  clone,
  createPortfolioReview,
  deleteAllPortfolioReviews,
  deletePortfolioReview,
  initializePortfolio,
  itemSubtitle,
  itemTitle,
  loadPortfolio,
  makeNewItem,
  mergeDefaults,
  savePortfolio,
  updatePortfolioReview,
  uploadInlinePortfolioAssets,
} from './lib/storage.js';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';

function App() {
  const [data, setData] = useState(() => clone(DEFAULT_DATA));
  const [loaded, setLoaded] = useState(false);
  const [loadingTimedOut, setLoadingTimedOut] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [projectTab, setProjectTab] = useState('film');
  const [detail, setDetail] = useState(null);
  const [editor, setEditor] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const importInput = useRef(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoadingTimedOut(true), 4500);
    return () => window.clearTimeout(timeout);
  }, []);

  const notify = useCallback((message, isError = false) => {
    setToast({ message, isError });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    let active = true;
    loadPortfolio()
      .then((saved) => {
        if (active) {
          setData(saved);
          setLoaded(true);
        }
      })
      .catch((error) => {
        console.error('Gagal memuat data portofolio:', error);
        if (active) {
          setLoaded(true);
          notify('Data tersimpan tidak dapat dimuat.', true);
        }
      });
    return () => {
      active = false;
      window.clearTimeout(toastTimer.current);
      window.clearTimeout(saveTimer.current);
    };
  }, [notify]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let active = true;
    supabase.auth.getSession()
      .then(async ({ data: sessionData, error }) => {
        if (error) throw error;
        if (!sessionData.session) return;
        const { data: isAdmin, error: roleError } = await supabase.rpc('is_portfolio_admin');
        if (roleError) throw roleError;
        if (!isAdmin) {
          await supabase.auth.signOut();
          if (active) notify('Akun ini tidak memiliki akses admin.', true);
          return;
        }
        if (active) setAdmin(true);
      })
      .catch((error) => {
        console.error('Gagal memeriksa sesi admin Supabase:', error);
        if (active) notify('Sesi admin tidak dapat diverifikasi.', true);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  useEffect(() => {
    if (!loaded || !admin) return undefined;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      savePortfolio(data)
        .then((saved) => {
          if (JSON.stringify(saved) !== JSON.stringify(data)) {
            setData((current) => (current === data ? saved : current));
          }
        })
        .catch((error) => {
          console.error('Gagal menyimpan data portofolio:', error);
          notify('Data gagal disimpan ke Supabase. Coba lagi atau ekspor JSON sebagai cadangan.', true);
        });
    }, 250);
    return () => window.clearTimeout(saveTimer.current);
  }, [admin, data, loaded, notify]);

  useEffect(() => {
    document.body.classList.toggle('admin-active', admin);
  }, [admin]);

  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (['film', 'video-kreatif', 'news'].includes(hash)) {
        setActiveTab('project');
        setProjectTab(hash);
      } else if (TABS.some(([id]) => id === hash)) {
        setActiveTab(hash);
      } else if (hash === 'wishlist' || hash === 'ulasan') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  const updateText = useCallback((key, value) => {
    setData((current) => ({ ...current, texts: { ...current.texts, [key]: value } }));
  }, []);

  const changeTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'wishlist') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } else {
      window.location.hash = tab;
    }
  };

  const changeProjectTab = (tab) => {
    setProjectTab(tab);
    window.location.hash = tab;
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setAuthBusy(true);
    setLoginError('');
    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi. Atur VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY.');
      }
      const email = loginEmail.trim().toLowerCase();
      if (!loaded) throw new Error('Data portofolio masih dimuat. Coba lagi sebentar.');
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;

      const { data: isAdmin, error: roleError } = await supabase.rpc('is_portfolio_admin');
      if (roleError) throw roleError;
      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error('Email ini belum terverifikasi sebagai admin. Gunakan email yang diundang, lalu verifikasi emailnya.');
      }

      setData(await initializePortfolio(data));
      setAdmin(true);
      setLoginOpen(false);
      setPassword('');
      setLoginError('');
      notify('Admin Mode aktif · tersambung ke Supabase');
    } catch (error) {
      console.error('Gagal masuk ke Supabase Auth:', error);
      setLoginError(error.message || 'Login Supabase gagal.');
    } finally {
      setAuthBusy(false);
    }
  };

  const toggleAdmin = async () => {
    if (!isSupabaseConfigured || !supabase) {
      notify('Supabase belum dikonfigurasi. Admin Mode memerlukan koneksi Supabase.', true);
      return;
    }
    if (admin) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Gagal keluar dari Supabase Auth:', error);
        notify('Gagal keluar dari akun admin.', true);
        return;
      }
      setAdmin(false);
      notify('Keluar dari Admin Mode');
    } else {
      setLoginOpen(true);
    }
  };

  const updateCollection = (collection, transform) => {
    setData((current) => ({
      ...current,
      [collection]: transform(current[collection] || []),
    }));
  };

  const moveEntry = (collection, item, direction) => {
    updateCollection(collection, (items) => {
      const index = items.findIndex((entry) => entry.id === item.id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= items.length) return items;
      const reordered = [...items];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  };

  const openEntryEditor = (collection, item = null) => {
    const isNew = item === null;
    const value = item ? { ...item } : makeNewItem(collection);
    setEditor({
      type: 'entry',
      collection,
      title: `${isNew ? 'Tambah' : 'Edit'} ${COLLECTIONS[collection].title}`,
      value,
      onSave: async (parsed) => {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Data item tidak valid.');
        }
        let safeItem = { ...parsed, id: parsed.id || `${collection}_${Date.now()}` };
        if (collection === 'reviews' && parsed.source === 'supabase') {
          safeItem = await updatePortfolioReview(parsed);
        }
        updateCollection(collection, (items) => {
          if (isNew) return [...items, safeItem];
          return items.map((entry) => (entry.id === item.id ? safeItem : entry));
        });
        setEditor(null);
        notify('Perubahan tersimpan');
      },
    });
  };

  const deleteEntry = async (collection, item) => {
    if (!window.confirm(`Hapus "${itemTitle(item, collection)}"?`)) return;
    try {
      if (collection === 'reviews' && item.source === 'supabase') {
        await deletePortfolioReview(item.id);
      }
      updateCollection(collection, (items) => items.filter((entry) => entry.id !== item.id));
      notify('Item berhasil dihapus');
    } catch (error) {
      console.error('Gagal menghapus item portofolio:', error);
      notify('Item gagal dihapus dari Supabase.', true);
    }
  };

  const openDetail = (collection, item) => setDetail({
    collection,
    item,
    startUnmuted: collection === 'creativeVideos',
  });

  const openHeroEditor = () => setEditor({
    type: 'hero',
    title: 'Edit Hero Media',
    value: { ...data.hero, cvUrl: data.cvUrl },
    onSave: (value) => {
      if (!value || typeof value.bannerUrl !== 'string' || typeof value.portraitUrl !== 'string' || typeof value.cvUrl !== 'string') {
        throw new Error('Banner, foto profil, dan CV harus berupa URL atau file yang valid.');
      }
      const { cvUrl, ...hero } = value;
      setData((current) => ({ ...current, hero: { ...current.hero, ...hero }, cvUrl }));
      setEditor(null);
      notify('Hero media dan CV tersimpan');
    },
  });

  const openTextsEditor = () => setEditor({
    type: 'texts',
    title: 'Edit Teks Portofolio',
    value: { ...data.texts },
    onSave: (value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Data teks tidak valid.');
      setData((current) => ({ ...current, texts: { ...current.texts, ...value } }));
      setEditor(null);
      notify('Teks portofolio diperbarui');
    },
  });

  const openStatsEditor = () => setEditor({
    type: 'stats',
    title: 'Edit Statistik',
    value: (data.stats || []).map((stat) => ({ ...stat })),
    onSave: (value) => {
      if (!Array.isArray(value)) throw new Error('Statistik harus berupa daftar.');
      setData((current) => ({ ...current, stats: value }));
      setEditor(null);
      notify('Statistik diperbarui');
    },
  });

  const openSkillsEditor = () => setEditor({
    type: 'chips',
    title: 'Edit Keahlian Utama',
    value: [...(data.aboutChips || [])],
    onSave: (value) => {
      if (!Array.isArray(value) || value.some((skill) => typeof skill !== 'string')) {
        throw new Error('Keahlian harus berupa daftar teks.');
      }
      setData((current) => ({ ...current, aboutChips: value.filter((skill) => skill.trim()) }));
      setEditor(null);
      notify('Keahlian utama diperbarui');
    },
  });

  const openCvEditor = () => setEditor({
    type: 'cv',
    title: 'Ubah CV',
    value: { cvUrl: data.cvUrl },
    onSave: (value) => {
      if (typeof value.cvUrl !== 'string') throw new Error('CV harus berupa URL atau file PDF.');
      setData((current) => ({ ...current, cvUrl: value.cvUrl }));
      setEditor(null);
      notify('CV diperbarui');
    },
  });

  const updateStat = (index, field, value) => {
    setData((current) => ({
      ...current,
      stats: (current.stats || []).map((stat, statIndex) => (
        statIndex === index ? { ...stat, [field]: value } : stat
      )),
    }));
  };

  const saveEditor = async (event, value) => {
    event.preventDefault();
    try {
      await editor.onSave(await uploadInlinePortfolioAssets(value));
    } catch (error) {
      notify(error.message || 'Perubahan gagal disimpan.', true);
    }
  };

  const submitReview = async (review) => {
    const saved = await createPortfolioReview(review);
    setData((current) => ({
      ...current,
      reviews: [saved, ...(current.reviews || []).filter((item) => item.id !== saved.id)],
    }));
  };

  const toggleReview = async (review) => {
    try {
      const saved = review.source === 'supabase'
        ? await updatePortfolioReview({ ...review, hidden: !review.hidden })
        : { ...review, hidden: !review.hidden };
      updateCollection('reviews', (items) => items.map((item) => (item.id === review.id ? saved : item)));
    } catch (error) {
      console.error('Gagal memperbarui ulasan:', error);
      notify('Status ulasan gagal disimpan.', true);
    }
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bangalghi-portfolio-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON berhasil diekspor');
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('File JSON harus berisi object data portofolio.');
      }
      setData(await uploadInlinePortfolioAssets(mergeDefaults(parsed)));
      notify('Backup berhasil diimpor');
    } catch (error) {
      notify(`Gagal mengimpor backup: ${error.message}`, true);
    } finally {
      event.target.value = '';
    }
  };

  const resetData = async () => {
    if (!window.confirm('Kembalikan seluruh data portofolio ke pengaturan awal?')) return;
    try {
      await deleteAllPortfolioReviews();
      setData(clone(DEFAULT_DATA));
      notify('Data awal berhasil dipulihkan');
    } catch (error) {
      console.error('Gagal mereset data portofolio:', error);
      notify('Data gagal direset di Supabase.', true);
    }
  };

  if (!loaded && !loadingTimedOut) {
    return (
      <div className="portfolio-loading-screen" role="status" aria-live="polite">
        <div className="loading-orbit" aria-hidden="true"><span /></div>
        <p>Welcome to BangAlghi — Portfolio is loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-[#F4F4F5] bg-ambient antialiased pb-24">
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-line bg-obsidian/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-3 shrink-0">
            <div>
              <div className="font-syne font-bold text-white">@bangAlghi</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA]">experience addict</div>
            </div>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#A1A1AA]">
            <a href="#hero" className="hover:text-emeraldLux-400">Home</a>
            <a href="#about" className="hover:text-emeraldLux-400">About</a>
            <a href="#portfolio-hub" className="hover:text-emeraldLux-400">Explore</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href={data.cvUrl} target="_blank" rel="noreferrer" className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-card border border-line text-xs font-semibold text-white">Download CV</a>
            <button type="button" onClick={toggleAdmin} aria-label={admin ? 'Keluar dari Admin Mode' : 'Login Admin'} title={admin ? 'Keluar Admin' : 'Login Admin'} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-white hover:border-emeraldLux-500 hover:text-emeraldLux-400">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main>
        <HeroSection
          admin={admin}
          hero={data.hero}
          texts={data.texts}
          stats={data.stats || []}
          cvUrl={data.cvUrl}
          onUpdateText={updateText}
          onEditHero={openHeroEditor}
          onEditTexts={openTextsEditor}
          onEditStats={openStatsEditor}
          onUpdateStat={updateStat}
        />

        <AboutSection
          admin={admin}
          texts={data.texts}
          aboutChips={data.aboutChips}
          onUpdateText={updateText}
          onEditSkills={openSkillsEditor}
        />

        <PortfolioHub
          admin={admin}
          data={data}
          activeTab={activeTab}
          projectTab={projectTab}
          onSelectTab={changeTab}
          onSelectProjectTab={changeProjectTab}
          onUpdateText={updateText}
          onEditCv={openCvEditor}
          onAddEntry={openEntryEditor}
          onEditEntry={openEntryEditor}
          onDeleteEntry={deleteEntry}
          onMoveEntry={moveEntry}
          onOpenEntry={openDetail}
        />
      </main>

      <section id="reviews" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ReviewsPanel
          admin={admin}
          reviews={data.reviews || []}
          notify={notify}
          onSubmitReview={submitReview}
          onToggleReview={toggleReview}
          onEditEntry={openEntryEditor}
          onDeleteEntry={deleteEntry}
        />
      </section>

      <footer className="border-t border-line py-10 bg-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <div>@bangAlghi · <EditableText value={data.texts.footerName} enabled={admin} onSave={(value) => updateText('footerName', value)} /></div>
          <div className="font-serif italic text-base text-champagne-400"><EditableText value={data.texts.footerTagline} enabled={admin} onSave={(value) => updateText('footerTagline', value)} /></div>
        </div>
      </footer>

      {admin && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl px-3.5 py-2.5 rounded-2xl lux-panel border-emeraldLux-500/50 shadow-2xl flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-emeraldLux-400">Admin Mode Aktif</span>
          <div className="flex flex-wrap gap-2">
            <AdminButton onClick={openHeroEditor}>Hero</AdminButton>
            <AdminButton onClick={() => changeTab('wishlist')}>Wishlist archive</AdminButton>
            <AdminButton onClick={exportBackup}>Export JSON</AdminButton>
            <AdminButton onClick={() => importInput.current?.click()}>Import JSON</AdminButton>
            <AdminButton danger onClick={resetData}>Reset Awal</AdminButton>
            <input ref={importInput} type="file" accept="application/json" className="hidden" onChange={importBackup} />
          </div>
        </div>
      )}

      {loginOpen && (
        <Modal title="Akses Admin" onClose={() => setLoginOpen(false)}>
          <form onSubmit={submitLogin} className="space-y-4">
            <p className="text-xs text-[#A1A1AA]">Login khusus pemilik melalui Supabase Auth.</p>
            <input autoFocus type="email" required value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="Email admin" autoComplete="email" className="w-full px-4 py-2.5 rounded-xl bg-obsidian border border-line text-sm text-white" />
            <input type="password" required minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" autoComplete="current-password" className="w-full px-4 py-2.5 rounded-xl bg-obsidian border border-line text-sm text-white" />
            {loginError && <p role="alert" className="text-sm text-red-400">{loginError}</p>}
            <button type="submit" disabled={authBusy} className="w-full py-2.5 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm disabled:opacity-60">
              {authBusy ? 'Memproses...' : 'Masuk Admin Mode'}
            </button>
          </form>
        </Modal>
      )}

      {editor && (
        <Modal title={editor.title} onClose={() => setEditor(null)} wide expandable>
          <AdminEditor editor={editor} onSave={saveEditor} onClose={() => setEditor(null)} />
        </Modal>
      )}

      {detail && (
        <Modal title={itemTitle(detail.item, detail.collection)} onClose={() => setDetail(null)} wide expandable>
          <div className="space-y-4">
            {itemSubtitle(detail.item) && <p className="text-sm text-emeraldLux-400">{itemSubtitle(detail.item)}</p>}
            <Carousel item={detail.item} collection={detail.collection} startUnmuted={detail.startUnmuted} />
            {detail.item.description && <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-line">{detail.item.description}</p>}
            {detail.item.notes && <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-line">{detail.item.notes}</p>}
            {detail.collection === 'skills' && (
              <div className="flex flex-wrap gap-2 text-xs">
                {detail.item.category && <span className="rounded-full border border-line px-3 py-1 text-emeraldLux-400">{detail.item.category}</span>}
                {detail.item.level && <span className="rounded-full border border-line px-3 py-1 text-champagne-400">{detail.item.level}</span>}
              </div>
            )}
            {admin && <AdminButton onClick={() => { setDetail(null); openEntryEditor(detail.collection, detail.item); }}>Edit item</AdminButton>}
          </div>
        </Modal>
      )}

      {toast && (
        <div role={toast.isError ? 'alert' : 'status'} className={`fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-xl lux-panel text-white text-xs sm:text-sm font-medium shadow-2xl transition-all duration-300 ${toast.isError ? 'border-red-500/70' : 'border-emeraldLux-500/70'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
