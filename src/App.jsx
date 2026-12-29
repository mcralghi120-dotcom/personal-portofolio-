import { useCallback, useEffect, useRef, useState } from 'react';
import AdminButton from './components/AdminButton.jsx';
import EditableText from './components/EditableText.jsx';
import Modal from './components/Modal.jsx';
import HeroSection from './sections/HeroSection.jsx';
import AboutSection from './sections/AboutSection.jsx';
import PortfolioHub from './sections/PortfolioHub.jsx';
import { DEFAULT_DATA } from './data.js';
import {
  ADMIN_FALLBACK_PASSWORD,
  ADMIN_PASSWORD_HASH,
  COLLECTIONS,
  TABS,
} from './lib/constants.js';
import {
  clone,
  imageError,
  itemSubtitle,
  itemTitle,
  loadPortfolio,
  makeNewItem,
  mergeDefaults,
  savePortfolio,
} from './lib/storage.js';

function App() {
  const [data, setData] = useState(() => clone(DEFAULT_DATA));
  const [loaded, setLoaded] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [projectTab, setProjectTab] = useState('film');
  const [detail, setDetail] = useState(null);
  const [editor, setEditor] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const importInput = useRef(null);
  const saveTimer = useRef(null);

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
    if (!loaded) return undefined;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      savePortfolio(data).catch((error) => {
        console.error('Gagal menyimpan data portofolio:', error);
        notify('Data gagal disimpan. Coba ekspor JSON sebagai cadangan.', true);
      });
    }, 250);
    return () => window.clearTimeout(saveTimer.current);
  }, [data, loaded, notify]);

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
    window.location.hash = tab;
  };

  const changeProjectTab = (tab) => {
    setProjectTab(tab);
    window.location.hash = tab;
  };

  const verifyPassword = async (value) => {
    const clean = value.trim();
    if (window.crypto?.subtle) {
      try {
        const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
        const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
        if (hash === ADMIN_PASSWORD_HASH) return true;
      } catch {
        return clean === ADMIN_FALLBACK_PASSWORD;
      }
    }
    return clean === ADMIN_FALLBACK_PASSWORD;
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    if (await verifyPassword(password)) {
      setAdmin(true);
      setLoginOpen(false);
      setPassword('');
      setLoginError('');
      notify('Admin Mode aktif');
    } else {
      setLoginError('Password tidak sesuai.');
    }
  };

  const toggleAdmin = () => {
    if (admin) {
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

  const openJsonEditor = (title, value, onSave) => {
    setEditor({ title, value: JSON.stringify(value, null, 2), onSave });
  };

  const openEntryEditor = (collection, item = null) => {
    const isNew = item === null;
    const value = item || makeNewItem(collection);
    openJsonEditor(
      `${isNew ? 'Tambah' : 'Edit'} ${COLLECTIONS[collection].title}`,
      value,
      (parsed) => {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Data harus berupa object JSON.');
        }
        const safeItem = { ...parsed, id: parsed.id || `${collection}_${Date.now()}` };
        updateCollection(collection, (items) => {
          if (isNew) return [...items, safeItem];
          return items.map((entry) => (entry.id === item.id ? safeItem : entry));
        });
        setEditor(null);
        notify('Perubahan tersimpan');
      },
    );
  };

  const deleteEntry = (collection, item) => {
    if (!window.confirm(`Hapus "${itemTitle(item, collection)}"?`)) return;
    updateCollection(collection, (items) => items.filter((entry) => entry.id !== item.id));
    notify('Item berhasil dihapus');
  };

  const openDetail = (collection, item) => setDetail({ collection, item });

  const openHeroEditor = () => openJsonEditor('Pengaturan Hero', data.hero, (value) => {
    if (!value || typeof value !== 'object' || typeof value.bannerUrl !== 'string' || typeof value.portraitUrl !== 'string') {
      throw new Error('Hero harus memiliki bannerUrl dan portraitUrl berupa teks.');
    }
    setData((current) => ({ ...current, hero: { ...current.hero, ...value } }));
    setEditor(null);
    notify('Pengaturan hero tersimpan');
  });

  const openTextsEditor = () => openJsonEditor('Edit teks hero', data.texts, (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Data teks tidak valid.');
    setData((current) => ({ ...current, texts: { ...current.texts, ...value } }));
    setEditor(null);
    notify('Teks hero diperbarui');
  });

  const openStatsEditor = () => openJsonEditor('Edit statistik', data.stats, (value) => {
    if (!Array.isArray(value)) throw new Error('Statistik harus berupa array.');
    setData((current) => ({ ...current, stats: value }));
    setEditor(null);
    notify('Statistik diperbarui');
  });

  const openSkillsEditor = () => openJsonEditor('Edit keahlian (array JSON)', data.aboutChips, (value) => {
    if (!Array.isArray(value)) throw new Error('Keahlian harus berupa array.');
    setData((current) => ({ ...current, aboutChips: value }));
    setEditor(null);
    notify('Keahlian diperbarui');
  });

  const openCvEditor = () => openJsonEditor('Ubah tautan CV', { cvUrl: data.cvUrl }, (value) => {
    if (typeof value.cvUrl !== 'string') throw new Error('cvUrl harus berupa teks.');
    setData((current) => ({ ...current, cvUrl: value.cvUrl }));
    setEditor(null);
    notify('Tautan CV diperbarui');
  });

  const updateStat = (index, field, value) => {
    setData((current) => ({
      ...current,
      stats: (current.stats || []).map((stat, statIndex) => (
        statIndex === index ? { ...stat, [field]: value } : stat
      )),
    }));
  };

  const saveEditor = (event) => {
    event.preventDefault();
    try {
      editor.onSave(JSON.parse(editor.value));
    } catch (error) {
      notify(error instanceof SyntaxError ? 'Format JSON tidak valid.' : error.message, true);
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
      setData(mergeDefaults(parsed));
      notify('Backup berhasil diimpor');
    } catch (error) {
      notify(`Gagal mengimpor backup: ${error.message}`, true);
    } finally {
      event.target.value = '';
    }
  };

  const resetData = () => {
    if (!window.confirm('Kembalikan seluruh data portofolio ke pengaturan awal?')) return;
    setData(clone(DEFAULT_DATA));
    notify('Data awal berhasil dipulihkan');
  };

  return (
    <div className="min-h-screen bg-obsidian text-[#F4F4F5] bg-ambient antialiased pb-24">
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-line bg-obsidian/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-emeraldLux-500/10 border border-emeraldLux-500/30 flex items-center justify-center font-display text-xl text-emeraldLux-400">BA</div>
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
            <button type="button" onClick={toggleAdmin} className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-line bg-card text-white">
              {admin ? 'Admin Aktif · Keluar' : 'Admin Mode'}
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
          updateCollection={updateCollection}
          notify={notify}
          onAddEntry={openEntryEditor}
          onEditEntry={openEntryEditor}
          onDeleteEntry={deleteEntry}
          onOpenEntry={openDetail}
        />
      </main>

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
            <p className="text-xs text-[#A1A1AA]">Masukkan kredensial untuk mengaktifkan mode pengelolaan portofolio.</p>
            <input autoFocus type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan password admin" autoComplete="current-password" className="w-full px-4 py-2.5 rounded-xl bg-obsidian border border-line text-sm text-white" />
            {loginError && <p role="alert" className="text-sm text-red-400">{loginError}</p>}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Masuk Admin Mode</button>
          </form>
        </Modal>
      )}

      {editor && (
        <Modal title={editor.title} onClose={() => setEditor(null)} wide>
          <form onSubmit={saveEditor} className="space-y-3">
            <p className="text-xs text-[#A1A1AA]">Ubah data sebagai JSON. Properti photos/clips dapat diisi sebagai array URL dan objek.</p>
            <textarea
              value={editor.value}
              onChange={(event) => setEditor({ ...editor, value: event.target.value })}
              rows="16"
              spellCheck="false"
              className="w-full px-4 py-3 rounded-xl bg-obsidian border border-line text-xs sm:text-sm text-white font-mono"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditor(null)} className="px-4 py-2 rounded-xl border border-line text-white text-sm">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Simpan</button>
            </div>
          </form>
        </Modal>
      )}

      {detail && (
        <Modal title={itemTitle(detail.item, detail.collection)} onClose={() => setDetail(null)} wide>
          <div className="space-y-4">
            {itemSubtitle(detail.item) && <p className="text-sm text-emeraldLux-400">{itemSubtitle(detail.item)}</p>}
            {detail.item.description && <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-line">{detail.item.description}</p>}
            {detail.item.notes && <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-line">{detail.item.notes}</p>}
            {detail.item.photos?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detail.item.photos.map((photo, index) => <img key={`${photo}-${index}`} src={photo} alt={`${itemTitle(detail.item, detail.collection)} ${index + 1}`} className="w-full rounded-xl object-cover max-h-80" onError={(event) => imageError(event, 'Dokumentasi')} />)}
              </div>
            )}
            {detail.item.videoUrl && <a href={detail.item.videoUrl} target="_blank" rel="noreferrer" className="text-sm text-emeraldLux-400 underline">Buka video / tautan</a>}
            {detail.item.link && <a href={detail.item.link} target="_blank" rel="noreferrer" className="block text-sm text-emeraldLux-400 underline">Buka tautan terkait</a>}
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
