import { DEFAULT_DATA } from '../data.js';
import { COLLECTIONS } from './constants.js';
import { isSupabaseConfigured, supabase } from './supabase.js';

const DB_NAME = 'BangAlghiPortfolioDB';
const STORE_NAME = 'portfolioState';
const STATE_KEY = 'main';
const PORTFOLIO_STATE_ID = 'main';
const LS_FALLBACK_KEY = 'bangalghi_portfolio_v3_fallback';
const MEDIA_BUCKET = 'Portofolio-media';
const LEGACY_TEMPLATE_PORTRAIT_ID = 'photo-1506794778202-cad84cf45f1d';
const MEDIA_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
};

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase belum dikonfigurasi. Atur VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return supabase;
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function mergeDefaults(saved) {
  const defaults = clone(DEFAULT_DATA);
  const savedHero = { ...(saved.hero || {}) };
  if (typeof savedHero.portraitUrl === 'string' && savedHero.portraitUrl.includes(LEGACY_TEMPLATE_PORTRAIT_ID)) {
    savedHero.portraitUrl = '';
  }
  return {
    ...defaults,
    ...saved,
    hero: { ...defaults.hero, ...savedHero },
    texts: { ...defaults.texts, ...(saved.texts || {}) },
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function loadLegacyPortfolio() {
  try {
    const database = await openDatabase();
    const saved = await new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(STATE_KEY);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (saved) return mergeDefaults(saved);
  } catch {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) return mergeDefaults(JSON.parse(raw));
  }

  return clone(DEFAULT_DATA);
}

function mapReview(row) {
  return {
    id: row.id,
    name: row.reviewer_name,
    role: row.role_label || '',
    rating: row.rating,
    message: row.comment,
    date: new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(row.created_at)),
    hidden: row.hidden,
    source: 'supabase',
  };
}

export async function loadPortfolio() {
  if (!isSupabaseConfigured || !supabase) return loadLegacyPortfolio();

  const [{ data: state, error: stateError }, { data: reviewRows, error: reviewError }] = await Promise.all([
    supabase.from('portfolio_state').select('data').eq('id', PORTFOLIO_STATE_ID).maybeSingle(),
    supabase.from('portfolio_reviews').select('*').order('created_at', { ascending: false }),
  ]);
  if (stateError) throw stateError;
  if (reviewError) throw reviewError;

  const portfolio = state ? mergeDefaults(state.data) : await loadLegacyPortfolio();
  const remoteReviews = (reviewRows || []).map(mapReview);
  if (remoteReviews.length) {
    const remoteIds = new Set(remoteReviews.map((review) => review.id));
    portfolio.reviews = [
      ...remoteReviews,
      ...(portfolio.reviews || []).filter((review) => !remoteIds.has(review.id)),
    ];
  }
  return portfolio;
}

async function uploadInlineAssets(value, uploadedPaths) {
  if (typeof value === 'string') {
    const match = value.match(/^data:([^;,]+);base64,/i);
    if (!match) return value;
    const contentType = match[1].toLowerCase();
    const extension = MEDIA_EXTENSIONS[contentType];
    if (!extension) {
      throw new Error(`Tipe media ${contentType} tidak didukung untuk upload.`);
    }

    const client = requireSupabase();
    const blob = await (await fetch(value)).blob();
    const fileName = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const path = `portfolio/${new Date().toISOString().slice(0, 10)}/${fileName}.${extension}`;
    const { error } = await client.storage.from(MEDIA_BUCKET).upload(path, blob, {
      contentType,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) throw error;
    uploadedPaths.push(path);
    return client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => uploadInlineAssets(item, uploadedPaths)));
  }
  if (value && typeof value === 'object') {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, item]) => [key, await uploadInlineAssets(item, uploadedPaths)]),
    );
    return Object.fromEntries(entries);
  }
  return value;
}

export async function uploadInlinePortfolioAssets(value) {
  return uploadInlineAssets(value, []);
}

export async function initializePortfolio(data) {
  const client = requireSupabase();
  const normalized = await uploadInlinePortfolioAssets(data);
  const { error } = await client.from('portfolio_state').upsert(
    { id: PORTFOLIO_STATE_ID, data: normalized },
    { onConflict: 'id', ignoreDuplicates: true },
  );
  if (error) throw error;
  return loadPortfolio();
}

export async function savePortfolio(data) {
  const client = requireSupabase();
  const uploadedPaths = [];
  try {
    const normalized = await uploadInlineAssets(data, uploadedPaths);
    const { error } = await client.from('portfolio_state').upsert(
      {
        id: PORTFOLIO_STATE_ID,
        data: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );
    if (error) throw error;
    return normalized;
  } catch (error) {
    if (uploadedPaths.length) {
      const { error: cleanupError } = await client.storage.from(MEDIA_BUCKET).remove(uploadedPaths);
      if (cleanupError) console.error('Gagal membersihkan upload media yang tidak tersimpan:', cleanupError);
    }
    throw error;
  }
}

export async function createPortfolioReview(review) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('portfolio_reviews')
    .insert({
      reviewer_name: review.name.trim(),
      role_label: review.role.trim(),
      rating: Number(review.rating),
      comment: review.message.trim(),
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapReview(data);
}

export async function updatePortfolioReview(review) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('portfolio_reviews')
    .update({
      reviewer_name: review.name.trim(),
      role_label: review.role.trim(),
      rating: Number(review.rating),
      comment: review.message.trim(),
      hidden: Boolean(review.hidden),
    })
    .eq('id', review.id)
    .select('*')
    .single();
  if (error) throw error;
  return mapReview(data);
}

export async function deletePortfolioReview(id) {
  const client = requireSupabase();
  const { error } = await client.from('portfolio_reviews').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteAllPortfolioReviews() {
  const client = requireSupabase();
  const { error } = await client.from('portfolio_reviews').delete().not('id', 'is', null);
  if (error) throw error;
}

export function imagePlaceholder(label = 'BangAlghi') {
  const safeLabel = String(label).replace(/[<>&"]/g, '').slice(0, 28);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><rect width="900" height="600" fill="#131316"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#34D399" font-family="sans-serif" font-weight="700" font-size="34">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function imageError(event, label) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = imagePlaceholder(label);
}

export function itemTitle(item, collection) {
  const collectionTitleFields = {
    works: ['role', 'company'],
    sekolah: ['institution', 'school', 'degree'],
    organisasi: ['role', 'company'],
  };
  const collectionTitle = (collectionTitleFields[collection] || [])
    .map((field) => item[field])
    .find(Boolean);
  return collectionTitle || item.title || item.name || item.role || item.platform || item.school || item.institution || item.company || COLLECTIONS[collection].title;
}

export function itemSubtitle(item) {
  return [
    item.role && item.title ? item.role : '',
    item.client,
    item.company,
    item.issuer,
    item.school,
    item.institution,
    item.category,
    item.level,
    item.year,
    item.period,
    item.location,
  ].filter(Boolean).join(' · ');
}

export function makeNewItem(collection) {
  const id = `${collection}_${Date.now()}`;
  const base = { id, description: '', link: '', photos: [] };
  const titled = { ...base, title: 'Item Baru' };
  const examples = {
    profileLinks: { id, platform: 'Tautan Baru', handle: '', url: '', icon: 'link' },
    films: { ...titled, posterUrl: '', role: '', client: '', year: '', location: '', videoUrl: '', autoplay: true, aspectRatio: 'auto', attachments: [] },
    creativeVideos: { ...titled, client: '', year: '', videoUrl: '', autoplay: true, aspectRatio: 'auto', attachments: [] },
    news: { ...titled, date: '', location: '' },
    works: { ...base, role: '', company: '', type: '', period: '', location: '' },
    sekolah: { ...base, institution: '', degree: '', period: '', location: '', activities: '' },
    organisasi: { ...base, role: '', company: '', period: '', location: '' },
    achievements: { ...titled, issuer: '', category: '', date: '', credentialId: '' },
    skills: { id, name: '', category: 'Lainnya', level: 5, icon: '◆', iconUrl: '', notes: '' },
    wishlists: { id, name: 'Target Baru', category: '', status: 'Planned', progress: 0, notes: '', photos: [] },
    reviews: { id, name: '', role: '', rating: 5, message: '', date: new Date().toLocaleDateString('id-ID'), hidden: false },
  };
  return examples[collection] || base;
}
