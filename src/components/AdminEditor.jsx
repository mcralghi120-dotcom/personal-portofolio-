import { useState } from 'react';

const inputClass = 'w-full px-3 py-2.5 rounded-xl bg-obsidian border border-line text-sm text-white';
const labelClass = 'block text-xs font-semibold text-[#D4D4D8] mb-1.5';
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function TextField({ label, value, onChange, type = 'text', ...props }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        {...props}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

export default function AdminEditor({ editor, onSave, onClose }) {
  const [value, setValue] = useState(() => (
    editor.type === 'json' ? editor.value : { ...editor.value }
  ));
  const [uploadError, setUploadError] = useState('');

  const update = (field, nextValue) => {
    setValue((current) => ({ ...current, [field]: nextValue }));
    setUploadError('');
  };

  const upload = async (event, field, kind, multiple = false) => {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';
    setUploadError('');
    if (!files.length) return;

    try {
      for (const file of files) {
        const validType = kind === 'image'
          ? imageTypes.has(file.type)
          : file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
        const maxSize = kind === 'image' ? 8 * 1024 * 1024 : 15 * 1024 * 1024;
        if (!validType) {
          throw new Error(kind === 'image' ? 'Gunakan gambar JPEG, PNG, WebP, GIF, atau AVIF.' : 'Pilih file PDF.');
        }
        if (file.size > maxSize) {
          throw new Error(`Ukuran file maksimal ${kind === 'image' ? '8 MB' : '15 MB'}.`);
        }
      }

      const contents = await Promise.all(files.map(readFile));
      update(field, multiple ? [...(value[field] || []), ...contents] : contents[0]);
    } catch (error) {
      setUploadError(error.message);
    }
  };

  const save = (event) => onSave(event, value);

  return (
    <form onSubmit={save} className="space-y-4">
      {editor.type === 'hero' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <TextField label="URL banner" value={value.bannerUrl} onChange={(next) => update('bannerUrl', next)} />
              <label className="block">
                <span className={labelClass}>Upload foto banner (maks. 8 MB)</span>
                <input type="file" accept="image/*" onChange={(event) => upload(event, 'bannerUrl', 'image')} className="block w-full text-xs text-[#A1A1AA] file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-white" />
              </label>
              <img src={value.bannerUrl} alt="Pratinjau banner" className="h-28 w-full rounded-xl object-cover bg-card" />
            </div>
            <div className="space-y-3">
              <TextField label="URL foto profil" value={value.portraitUrl} onChange={(next) => update('portraitUrl', next)} />
              <label className="block">
                <span className={labelClass}>Upload foto profil (maks. 8 MB)</span>
                <input type="file" accept="image/*" onChange={(event) => upload(event, 'portraitUrl', 'image')} className="block w-full text-xs text-[#A1A1AA] file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-white" />
              </label>
              <img src={value.portraitUrl} alt="Pratinjau foto profil" className="h-28 w-24 rounded-xl object-cover bg-card" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Opacity banner (0–1)" type="number" min="0" max="1" step="0.01" value={value.bannerOpacity} onChange={(next) => update('bannerOpacity', Number(next))} />
            <TextField label="Posisi vertikal banner (0–100)" type="number" min="0" max="100" value={value.bannerPosY} onChange={(next) => update('bannerPosY', Number(next))} />
          </div>
          <label className="block">
            <span className={labelClass}>Bentuk foto profil</span>
            <select value={value.portraitMask} onChange={(event) => update('portraitMask', event.target.value)} className={inputClass}>
              <option value="bottom">Fade bawah</option>
              <option value="radial">Radial</option>
              <option value="round">Bulat</option>
            </select>
          </label>
          <CvFields value={value.cvUrl} onChange={(next) => update('cvUrl', next)} onUpload={(event) => upload(event, 'cvUrl', 'pdf')} />
        </>
      )}

      {editor.type === 'cv' && (
        <CvFields value={value.cvUrl} onChange={(next) => update('cvUrl', next)} onUpload={(event) => upload(event, 'cvUrl', 'pdf')} />
      )}

      {editor.type === 'achievement' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Nama pencapaian *" required value={value.title || ''} onChange={(next) => update('title', next)} />
            <TextField label="Penyelenggara / penerbit" value={value.issuer || ''} onChange={(next) => update('issuer', next)} />
            <TextField label="Kategori" value={value.category || ''} onChange={(next) => update('category', next)} />
            <TextField label="Tanggal / tahun" value={value.date || ''} onChange={(next) => update('date', next)} />
            <TextField label="ID kredensial" value={value.credentialId || ''} onChange={(next) => update('credentialId', next)} />
            <TextField label="Tautan sertifikat / detail" type="url" value={value.link || ''} onChange={(next) => update('link', next)} />
          </div>
          <label className="block">
            <span className={labelClass}>Deskripsi</span>
            <textarea value={value.description || ''} onChange={(event) => update('description', event.target.value)} rows="4" className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Tambah foto / sertifikat (maks. 8 MB per file)</span>
            <input type="file" accept="image/*" multiple onChange={(event) => upload(event, 'photos', 'image', true)} className="block w-full text-xs text-[#A1A1AA] file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-white" />
          </label>
          {!!value.photos?.length && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {value.photos.map((photo, index) => (
                <div key={`${index}-${photo.slice(0, 30)}`} className="space-y-2">
                  <img src={photo} alt={`Lampiran pencapaian ${index + 1}`} className="h-24 w-full rounded-lg object-cover bg-card" />
                  <button type="button" onClick={() => update('photos', value.photos.filter((_, photoIndex) => photoIndex !== index))} className="text-xs text-red-400">Hapus lampiran {index + 1}</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {editor.type === 'json' && (
        <>
          <p className="text-xs text-[#A1A1AA]">Editor JSON untuk data ini.</p>
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows="16"
            spellCheck="false"
            className={`${inputClass} font-mono text-xs sm:text-sm`}
          />
        </>
      )}

      {uploadError && <p role="alert" className="text-sm text-red-400">{uploadError}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-line text-white text-sm">Batal</button>
        <button type="submit" className="px-4 py-2 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Simpan</button>
      </div>
    </form>
  );
}

function CvFields({ value, onChange, onUpload }) {
  return (
    <div className="space-y-3">
      <TextField label="URL CV" type="text" value={value || ''} onChange={onChange} />
      <label className="block">
        <span className={labelClass}>Upload CV PDF (maks. 15 MB)</span>
        <input type="file" accept="application/pdf,.pdf" onChange={onUpload} className="block w-full text-xs text-[#A1A1AA] file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-white" />
      </label>
      {value && <a href={value} target="_blank" rel="noreferrer" className="inline-block text-xs text-emeraldLux-400 underline">Buka CV saat ini</a>}
    </div>
  );
}
