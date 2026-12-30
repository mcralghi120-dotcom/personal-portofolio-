import { useState } from 'react';

const inputClass = 'w-full px-3 py-2.5 rounded-xl bg-obsidian border border-line text-sm text-white';
const labelClass = 'block text-xs font-semibold text-[#D4D4D8] mb-1.5';
const fileClass = 'block w-full text-xs text-[#A1A1AA] file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-white';
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

const textFields = [
  ['hero', 'Bagian Hero', [
    ['heroWordmark', 'Wordmark'],
    ['heroGreeting', 'Sapaan'],
    ['brandDisplay', 'Nama brand'],
    ['fullName', 'Nama lengkap'],
    ['tagline', 'Tagline'],
    ['heroBio', 'Deskripsi singkat', 'textarea'],
    ['statsSectionLabel', 'Judul statistik'],
  ]],
  ['about', 'Bagian Tentang', [
    ['aboutEyebrow', 'Label bagian'],
    ['aboutTitle', 'Judul', 'textarea'],
    ['aboutQuote', 'Kutipan', 'textarea'],
    ['aboutP1Badge', 'Badge perjalanan 1'],
    ['aboutP1Year', 'Periode perjalanan 1'],
    ['aboutP1Title', 'Judul perjalanan 1'],
    ['aboutP1Body', 'Deskripsi perjalanan 1', 'textarea'],
    ['aboutP2Badge', 'Badge perjalanan 2'],
    ['aboutP2Year', 'Periode perjalanan 2'],
    ['aboutP2Title', 'Judul perjalanan 2'],
    ['aboutP2Body', 'Deskripsi perjalanan 2', 'textarea'],
  ]],
  ['directory', 'Direktori & Footer', [
    ['hubEyebrow', 'Label direktori'],
    ['hubTitle', 'Judul direktori'],
    ['profileSummary', 'Ringkasan profil', 'textarea'],
    ['footerName', 'Nama footer'],
    ['footerTagline', 'Tagline footer'],
  ]],
];

const itemFields = {
  profileLinks: [
    ['platform', 'Nama Aplikasi / Platform', 'text', true],
    ['handle', 'Nama akun / kontak'],
    ['url', 'URL tujuan', 'url'],
  ],
  films: [
    ['title', 'Judul Video / Film', 'text', true],
    ['client', 'Klien / Proyek'],
    ['year', 'Tahun'],
    ['videoUrl', 'URL Link Video', 'url'],
    ['role', 'Peran'],
    ['location', 'Lokasi'],
    ['link', 'Tautan eksternal', 'url'],
    ['aspectRatio', 'Rasio video', 'select', false, ['auto', '16:9', '9:16', '4:3', '1:1']],
  ],
  creativeVideos: [
    ['title', 'Judul Video', 'text', true],
    ['client', 'Klien / proyek'],
    ['year', 'Tahun'],
    ['videoUrl', 'URL Link Video', 'url'],
    ['aspectRatio', 'Rasio video', 'select', false, ['auto', '16:9', '9:16', '4:3', '1:1']],
  ],
  news: [
    ['title', 'Judul dokumentasi', 'text', true],
    ['date', 'Tanggal'],
    ['location', 'Lokasi'],
    ['description', 'Deskripsi', 'textarea'],
    ['link', 'Tautan publikasi', 'url'],
  ],
  works: [
    ['role', 'Peran', 'text', true],
    ['company', 'Perusahaan / klien'],
    ['type', 'Jenis pekerjaan'],
    ['period', 'Periode'],
    ['location', 'Lokasi'],
    ['description', 'Deskripsi', 'textarea'],
    ['link', 'Tautan terkait', 'url'],
  ],
  sekolah: [
    ['institution', 'Sekolah / institusi', 'text', true],
    ['degree', 'Program / gelar'],
    ['period', 'Periode'],
    ['location', 'Lokasi'],
    ['activities', 'Aktivitas', 'textarea'],
    ['description', 'Deskripsi', 'textarea'],
  ],
  organisasi: [
    ['role', 'Peran', 'text', true],
    ['company', 'Organisasi'],
    ['type', 'Jenis / jabatan'],
    ['period', 'Periode'],
    ['location', 'Lokasi'],
    ['description', 'Deskripsi', 'textarea'],
    ['link', 'Tautan terkait', 'url'],
  ],
  achievements: [
    ['title', 'Nama pencapaian', 'text', true],
    ['issuer', 'Penyelenggara / penerbit'],
    ['category', 'Kategori'],
    ['date', 'Tanggal / tahun'],
    ['credentialId', 'ID kredensial'],
    ['link', 'Tautan sertifikat / detail', 'url'],
    ['description', 'Deskripsi', 'textarea'],
  ],
  wishlists: [
    ['name', 'Nama target', 'text', true],
    ['category', 'Kategori'],
    ['status', 'Status', 'select', false, ['Planned', 'In Progress', 'Completed']],
    ['progress', 'Progress', 'range'],
    ['notes', 'Catatan', 'textarea'],
  ],
  skills: [
    ['name', 'Nama aplikasi / skill', 'text', true],
    ['category', 'Kategori', 'select', false, ['Editing & Video', 'Design', 'Development', 'Productivity', 'Data & Backend', 'Trading', 'Lainnya']],
    ['notes', 'Catatan singkat', 'textarea'],
  ],
  reviews: [
    ['name', 'Nama', 'text', true],
    ['role', 'Peran / kolaborasi'],
    ['rating', 'Rating', 'select', false, ['1', '2', '3', '4', '5']],
    ['message', 'Isi ulasan', 'textarea', true],
    ['hidden', 'Sembunyikan ulasan', 'toggle'],
  ],
};

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function TextField({ label, value, onChange, type = 'text', required = false, ...props }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}{required ? ' *' : ''}</span>
      <input {...props} required={required} type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className={inputClass} />
    </label>
  );
}

function TextArea({ label, value, onChange, required = false, rows = 4 }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}{required ? ' *' : ''}</span>
      <textarea required={required} value={value ?? ''} onChange={(event) => onChange(event.target.value)} rows={rows} className={inputClass} />
    </label>
  );
}

export default function AdminEditor({ editor, onSave, onClose }) {
  const [value, setValue] = useState(() => {
    if (editor.type === 'hero') {
      return {
        ...editor.value,
        bannerOpacity: editor.value.bannerOpacity ?? 0.34,
        portraitOpacity: editor.value.portraitOpacity ?? 1,
        overlayOpacity: editor.value.overlayOpacity ?? 1,
      };
    }
    if (Array.isArray(editor.value)) return editor.value.map((item) => (item && typeof item === 'object' ? { ...item } : item));
    const initial = { ...editor.value };
    if (editor.type === 'entry' && editor.collection === 'skills' && typeof initial.level === 'string') {
      const legacy = { Pemula: 2, Menengah: 5, Mahir: 8, Expert: 10 };
      initial.level = legacy[initial.level] || 5;
    }
    return initial;
  });
  const [uploadError, setUploadError] = useState('');
  const [photoDraft, setPhotoDraft] = useState('');
  const [skillLevel, setSkillLevel] = useState(() => {
    const level = Number(editor.value?.level);
    if (Number.isFinite(level) && level > 0) return Math.max(1, Math.min(10, level));
    const legacy = { Pemula: 2, Menengah: 5, Mahir: 8, Expert: 10 };
    return legacy[editor.value?.level] || 5;
  });

  const update = (field, nextValue) => {
    setValue((current) => ({ ...current, [field]: nextValue }));
    setUploadError('');
  };

  const uploadOne = async (event, onLoaded, kind = 'image') => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    setUploadError('');
    if (!file) return;
    const valid = kind === 'image'
      ? imageTypes.has(file.type)
      : file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const maxSize = kind === 'image' ? 8 * 1024 * 1024 : 15 * 1024 * 1024;
    if (!valid) {
      setUploadError(kind === 'image' ? 'Gunakan gambar JPEG, PNG, WebP, GIF, atau AVIF.' : 'Pilih file PDF.');
      return;
    }
    if (file.size > maxSize) {
      setUploadError(`Ukuran file maksimal ${kind === 'image' ? '8 MB' : '15 MB'}.`);
      return;
    }
    try {
      onLoaded(await readFile(file));
    } catch (error) {
      setUploadError(error.message);
    }
  };

  const updateListItem = (field, index, patch) => {
    update(field, (value[field] || []).map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };
  const removeListItem = (field, index) => update(field, (value[field] || []).filter((_, itemIndex) => itemIndex !== index));
  const setLevel = (next) => {
    setSkillLevel(next);
    update('level', next);
  };
  const skillLevelLabel = skillLevel >= 9 ? 'Expert' : skillLevel >= 7 ? 'Mahir' : skillLevel >= 4 ? 'Menengah' : 'Pemula';

  const renderItemField = ([name, label, type, required, options]) => {
    if (type === 'textarea') return <TextArea key={name} label={label} value={value[name]} required={required} onChange={(next) => update(name, next)} />;
    if (type === 'toggle') {
      return (
        <label key={name} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-obsidian px-3 py-3 text-sm text-white">
          <span>{label}</span>
          <input type="checkbox" checked={Boolean(value[name])} onChange={(event) => update(name, event.target.checked)} className="h-4 w-4 accent-emerald-500" />
        </label>
      );
    }
    if (type === 'select') {
      return (
        <label key={name} className="block">
          <span className={labelClass}>{label}</span>
          <select value={value[name] ?? options[0]} onChange={(event) => update(name, event.target.value)} className={inputClass}>
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      );
    }
    if (type === 'range') {
      const progress = Number(value[name]) || 0;
      return (
        <label key={name} className="block">
          <span className={labelClass}>{label} · {progress}%</span>
          <input type="range" min="0" max="100" step="1" value={progress} onChange={(event) => update(name, Number(event.target.value))} className="w-full accent-emerald-400" />
        </label>
      );
    }
    return <TextField key={name} label={label} type={type || 'text'} required={required} value={value[name]} onChange={(next) => update(name, next)} />;
  };

  const renderPhotos = () => (
    <section className="space-y-3 rounded-xl border border-line p-3">
      <h3 className="text-sm font-bold text-white">Foto dokumentasi</h3>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input type="url" value={photoDraft} onChange={(event) => setPhotoDraft(event.target.value)} placeholder="Tempel URL foto" className={inputClass} />
        <button type="button" onClick={() => {
          if (photoDraft.trim()) update('photos', [...(value.photos || []), photoDraft.trim()]);
          setPhotoDraft('');
        }} className="rounded-xl border border-line px-3 py-2 text-xs text-white">Tambah URL</button>
      </div>
      <label className="block">
        <span className={labelClass}>Upload foto (maks. 8 MB)</span>
        <input type="file" accept="image/*" multiple onChange={async (event) => {
          const files = Array.from(event.currentTarget.files || []);
          event.currentTarget.value = '';
          for (const file of files) {
            if (!imageTypes.has(file.type) || file.size > 8 * 1024 * 1024) {
              setUploadError('Pilih gambar JPEG, PNG, WebP, GIF, atau AVIF maksimal 8 MB per file.');
              return;
            }
          }
          try {
            const contents = await Promise.all(files.map(readFile));
            update('photos', [...(value.photos || []), ...contents]);
          } catch (error) {
            setUploadError(error.message);
          }
        }} className={fileClass} />
      </label>
      {(value.photos || []).map((photo, index) => (
        <div key={`${index}-${photo.slice(0, 24)}`} className="flex items-center gap-3 rounded-lg bg-obsidian p-2">
          <img src={photo} alt={`Foto dokumentasi ${index + 1}`} className="h-14 w-20 rounded object-cover" />
          <span className="min-w-0 flex-1 truncate text-xs text-[#A1A1AA]">{photo.startsWith('data:') ? `Foto ${index + 1}` : photo}</span>
          <button type="button" onClick={() => removeListItem('photos', index)} className="text-xs text-red-400">Hapus</button>
        </div>
      ))}
    </section>
  );

  const renderAttachments = () => (
    <section className="space-y-3 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white">Lampiran tambahan</h3>
        <button type="button" onClick={() => update('attachments', [...(value.attachments || []), { type: 'image', label: '', url: '' }])} className="text-xs text-emeraldLux-400">+ Tambah lampiran</button>
      </div>
      {(value.attachments || []).map((attachment, index) => (
        <div key={index} className="grid gap-2 rounded-lg bg-obsidian p-3 sm:grid-cols-[130px_1fr_auto]">
          <label>
            <span className={labelClass}>Jenis</span>
            <select value={attachment.type || 'image'} onChange={(event) => updateListItem('attachments', index, { type: event.target.value })} className={inputClass}>
              <option value="image">Foto</option>
              <option value="video">Video</option>
              <option value="link">Tautan / embed</option>
            </select>
          </label>
          <div className="space-y-2">
            <TextField label="Label" value={attachment.label} onChange={(next) => updateListItem('attachments', index, { label: next })} />
            <TextField label="URL" type="url" value={attachment.url} onChange={(next) => updateListItem('attachments', index, { url: next })} />
            {attachment.type === 'image' && (
              <input type="file" accept="image/*" onChange={(event) => uploadOne(event, (url) => updateListItem('attachments', index, { url }))} className={fileClass} />
            )}
          </div>
          <button type="button" onClick={() => removeListItem('attachments', index)} className="self-end text-xs text-red-400">Hapus</button>
        </div>
      ))}
    </section>
  );

  const save = (event) => onSave(event, value);

  return (
    <form onSubmit={save} className="space-y-4">
      {editor.type === 'hero' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <TextField label="URL banner" value={value.bannerUrl} onChange={(next) => update('bannerUrl', next)} />
              <label className="block"><span className={labelClass}>Upload banner (maks. 8 MB)</span><input type="file" accept="image/*" onChange={(event) => uploadOne(event, (url) => update('bannerUrl', url))} className={fileClass} /></label>
              <div className="relative h-28 overflow-hidden rounded-xl bg-card">
                <img src={value.bannerUrl} alt="Pratinjau banner" className="h-full w-full object-cover" style={{ opacity: value.bannerOpacity, objectPosition: `50% ${value.bannerPosY}%` }} />
                <div className="absolute inset-0 bg-gradient-to-b from-obsidian/50 to-transparent" style={{ opacity: value.overlayOpacity }} />
              </div>
              <label className="block">
                <span className={labelClass}>Opacity banner · {Math.round(value.bannerOpacity * 100)}%</span>
                <input type="range" min="0" max="1" step="0.05" value={value.bannerOpacity} onChange={(event) => update('bannerOpacity', Number(event.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block">
                <span className={labelClass}>Posisi vertikal banner · {value.bannerPosY}%</span>
                <input type="range" min="0" max="100" step="1" value={value.bannerPosY} onChange={(event) => update('bannerPosY', Number(event.target.value))} className="w-full accent-emerald-400" />
              </label>
            </div>
            <div className="space-y-3">
              <TextField label="URL foto profil" value={value.portraitUrl} onChange={(next) => update('portraitUrl', next)} />
              <label className="block"><span className={labelClass}>Upload foto profil (maks. 8 MB)</span><input type="file" accept="image/*" onChange={(event) => uploadOne(event, (url) => update('portraitUrl', url))} className={fileClass} /></label>
              <div className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-xl border border-line bg-[#0F2C23] text-center text-xs font-semibold tracking-wider text-emeraldLux-400" style={{ opacity: value.portraitOpacity }}>
                {value.portraitUrl
                  ? <img src={value.portraitUrl} alt="Pratinjau foto profil" className="h-full w-full object-cover" />
                  : 'BangAlghi'}
              </div>
              <label className="block">
                <span className={labelClass}>Opacity foto profil · {Math.round(value.portraitOpacity * 100)}%</span>
                <input type="range" min="0" max="1" step="0.05" value={value.portraitOpacity} onChange={(event) => update('portraitOpacity', Number(event.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block">
                <span className={labelClass}>Opacity overlay · {Math.round(value.overlayOpacity * 100)}%</span>
                <input type="range" min="0" max="1" step="0.05" value={value.overlayOpacity} onChange={(event) => update('overlayOpacity', Number(event.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block">
                <span className={labelClass}>Bentuk foto profil</span>
                <select value={value.portraitMask} onChange={(event) => update('portraitMask', event.target.value)} className={inputClass}>
                  <option value="bottom">Fade bawah</option><option value="radial">Radial</option><option value="round">Bulat</option>
                </select>
              </label>
            </div>
          </div>
          <CvFields value={value.cvUrl} onChange={(next) => update('cvUrl', next)} onUpload={(event) => uploadOne(event, (url) => update('cvUrl', url), 'pdf')} />
        </>
      )}

      {editor.type === 'cv' && <CvFields value={value.cvUrl} onChange={(next) => update('cvUrl', next)} onUpload={(event) => uploadOne(event, (url) => update('cvUrl', url), 'pdf')} />}

      {editor.type === 'texts' && textFields.map(([group, title, fields]) => (
        <section key={group} className="space-y-3 rounded-xl border border-line p-3">
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(([name, label, type]) => type === 'textarea'
              ? <TextArea key={name} label={label} value={value[name]} onChange={(next) => update(name, next)} rows={3} />
              : <TextField key={name} label={label} value={value[name]} onChange={(next) => update(name, next)} />)}
          </div>
        </section>
      ))}

      {editor.type === 'stats' && (
        <div className="space-y-3">
          {value.map((stat, index) => (
            <section key={index} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <TextField label="Nilai" value={stat.value} onChange={(next) => setValue((current) => current.map((item, i) => (i === index ? { ...item, value: next } : item)))} />
              <TextField label="Label" value={stat.label} onChange={(next) => setValue((current) => current.map((item, i) => (i === index ? { ...item, label: next } : item)))} />
              <TextField label="Deskripsi" value={stat.desc} onChange={(next) => setValue((current) => current.map((item, i) => (i === index ? { ...item, desc: next } : item)))} />
              <button type="button" onClick={() => setValue((current) => current.filter((_, i) => i !== index))} className="self-end text-xs text-red-400">Hapus</button>
            </section>
          ))}
          <button type="button" onClick={() => setValue((current) => [...current, { value: '', label: '', desc: '' }])} className="text-sm text-emeraldLux-400">+ Tambah statistik</button>
        </div>
      )}

      {editor.type === 'chips' && (
        <div className="space-y-3">
          {value.map((chip, index) => (
            <div key={index} className="flex gap-2">
              <TextField label={`Keahlian ${index + 1}`} value={chip} onChange={(next) => setValue((current) => current.map((item, i) => (i === index ? next : item)))} />
              <button type="button" onClick={() => setValue((current) => current.filter((_, i) => i !== index))} className="self-end text-xs text-red-400">Hapus</button>
            </div>
          ))}
          <button type="button" onClick={() => setValue((current) => [...current, ''])} className="text-sm text-emeraldLux-400">+ Tambah keahlian</button>
        </div>
      )}

      {editor.type === 'entry' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {(itemFields[editor.collection] || []).map(renderItemField)}
            {editor.collection === 'skills' && (
              <label className="block">
                <span className={labelClass}>Level · {skillLevel}/10 · {skillLevelLabel} {'★'.repeat(Math.max(1, Math.round(skillLevel / 2)))}</span>
                <input type="range" min="1" max="10" step="1" value={skillLevel} onChange={(event) => setLevel(Number(event.target.value))} className="w-full accent-emerald-400" />
              </label>
            )}
          </div>
          {['profileLinks', 'skills'].includes(editor.collection) && (
            <section className="space-y-3 rounded-xl border border-line p-3">
              <h3 className="text-sm font-bold text-white">Ikon / badge</h3>
              <TextField label="Emoji atau teks fallback" value={value.icon || ''} onChange={(next) => update('icon', next)} />
              <div className="flex flex-wrap gap-2" aria-label="Preset ikon">
                {['◆', '▶', '✦', '↗', '🎬', '🎨', '💻', '✉'].map((preset) => (
                  <button key={preset} type="button" onClick={() => update('icon', preset)} className={`h-9 min-w-9 rounded-lg border px-2 text-base ${value.icon === preset ? 'border-emeraldLux-500 text-emeraldLux-400' : 'border-line text-white'}`}>
                    {preset}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className={labelClass}>Pilih file ikon (gambar maksimal 8 MB)</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(event) => uploadOne(event, (url) => update('iconUrl', url))} className={fileClass} />
              </label>
              {value.iconUrl && (
                <div className="flex items-center gap-3">
                  <img src={value.iconUrl} alt="Pratinjau ikon" className="h-12 w-12 rounded-lg object-cover" />
                  <button type="button" onClick={() => update('iconUrl', '')} className="text-xs text-red-400">Hapus file ikon</button>
                </div>
              )}
            </section>
          )}
          {editor.collection === 'films' && (
            <section className="space-y-3 rounded-xl border border-emeraldLux-500/30 p-3">
              <h3 className="text-sm font-bold text-white">Poster / banner utama · Slide 1</h3>
              <TextField label="URL poster" value={value.posterUrl} onChange={(next) => update('posterUrl', next)} />
              <label className="block"><span className={labelClass}>Upload poster (maks. 8 MB)</span><input type="file" accept="image/*" onChange={(event) => uploadOne(event, (url) => update('posterUrl', url))} className={fileClass} /></label>
              {(value.posterUrl || value.photos?.[0]) && <img src={value.posterUrl || value.photos[0]} alt="Pratinjau poster film" className="h-36 w-full rounded-lg object-cover" />}
            </section>
          )}
          {['films', 'creativeVideos', 'news', 'works', 'sekolah', 'organisasi', 'achievements', 'wishlists'].includes(editor.collection) && renderPhotos()}
          {['films', 'creativeVideos', 'news'].includes(editor.collection) && renderAttachments()}
        </>
      )}

      {uploadError && <p role="alert" className="text-sm text-red-400">{uploadError}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={onClose} className="rounded-xl border border-line px-4 py-2 text-sm text-white">Batal</button>
        <button type="submit" className="rounded-xl bg-emeraldLux-500 px-4 py-2 text-sm font-bold text-obsidian">Simpan</button>
      </div>
    </form>
  );
}

function CvFields({ value, onChange, onUpload }) {
  return (
    <div className="space-y-3">
      <TextField label="URL CV" type="url" value={value || ''} onChange={onChange} />
      <label className="block"><span className={labelClass}>Upload CV PDF (maks. 15 MB)</span><input type="file" accept="application/pdf,.pdf" onChange={onUpload} className={fileClass} /></label>
      {value && <a href={value} target="_blank" rel="noreferrer" className="inline-block text-xs text-emeraldLux-400 underline">Buka CV saat ini</a>}
    </div>
  );
}
