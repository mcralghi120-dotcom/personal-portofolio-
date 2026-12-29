import { DEFAULT_DATA } from '../data.js';
import { COLLECTIONS } from './constants.js';

const DB_NAME = 'BangAlghiPortfolioDB';
const STORE_NAME = 'portfolioState';
const STATE_KEY = 'main';
const LS_FALLBACK_KEY = 'bangalghi_portfolio_v3_fallback';

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function mergeDefaults(saved) {
  const defaults = clone(DEFAULT_DATA);
  return {
    ...defaults,
    ...saved,
    hero: { ...defaults.hero, ...(saved.hero || {}) },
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

export async function loadPortfolio() {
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

export async function savePortfolio(data) {
  try {
    const database = await openDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(data, STATE_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('Penyimpanan dibatalkan'));
    });
  } catch (indexedDbError) {
    try {
      window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
    } catch (storageError) {
      throw new Error('Gagal menyimpan data ke IndexedDB maupun localStorage', {
        cause: storageError || indexedDbError,
      });
    }
  }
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
  return item.title || item.name || item.role || item.platform || item.school || item.company || COLLECTIONS[collection].title;
}

export function itemSubtitle(item) {
  return [
    item.role && item.title ? item.role : '',
    item.client,
    item.company,
    item.issuer,
    item.school,
    item.category,
    item.year,
    item.period,
    item.location,
  ].filter(Boolean).join(' · ');
}

export function makeNewItem(collection) {
  const id = `${collection}_${Date.now()}`;
  const base = { id, title: 'Item Baru', description: '', link: '', photos: [] };
  const examples = {
    profileLinks: { id, platform: 'Tautan Baru', handle: '', url: '', icon: 'link' },
    films: { ...base, role: '', year: '', location: '', videoUrl: '' },
    creativeVideos: { ...base, client: '', year: '', videoUrl: '', clips: [] },
    news: { ...base, date: '', location: '' },
    works: { ...base, role: '', company: '', type: '', period: '', location: '' },
    sekolah: { ...base, school: '', degree: '', year: '', location: '' },
    organisasi: { ...base, role: '', company: '', period: '', location: '' },
    achievements: { ...base, issuer: '', category: '', date: '', credentialId: '' },
    wishlists: { id, name: 'Target Baru', category: '', status: 'Planned', progress: 0, notes: '', photos: [] },
    reviews: { id, name: '', role: '', rating: 5, message: '', date: new Date().toLocaleDateString('id-ID'), hidden: false },
  };
  return examples[collection] || base;
}
