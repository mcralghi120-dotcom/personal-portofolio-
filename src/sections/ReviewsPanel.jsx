import { useMemo, useState } from 'react';
import AdminButton from '../components/AdminButton.jsx';

const EMPTY_DRAFT = { name: '', role: '', rating: 5, message: '' };

export default function ReviewsPanel({ admin, reviews, updateCollection, notify, onEditEntry, onDeleteEntry }) {
  const [reviewDraft, setReviewDraft] = useState(EMPTY_DRAFT);

  const visibleReviews = useMemo(
    () => reviews.filter((review) => admin || !review.hidden),
    [admin, reviews],
  );

  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  const submitReview = (event) => {
    event.preventDefault();
    const review = {
      id: `rev_${Date.now()}`,
      ...reviewDraft,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      hidden: false,
    };
    updateCollection('reviews', (items) => [review, ...items]);
    setReviewDraft(EMPTY_DRAFT);
    notify('Terima kasih atas ulasanmu!');
  };

  const toggleReview = (review) => {
    updateCollection('reviews', (items) => items.map((item) => (
      item.id === review.id ? { ...item, hidden: !item.hidden } : item
    )));
  };

  return (
    <div className="space-y-6">
      <div className="lux-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-3xl font-display text-emeraldLux-400">{average} / 5</div>
          <div className="text-xs text-[#A1A1AA]">{visibleReviews.length} Ulasan</div>
        </div>
        <div className="text-champagne-400 text-xl" aria-label={`${average} dari 5 bintang`}>★★★★★</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleReviews.map((review) => (
          <article key={review.id} className="lux-card rounded-2xl p-5">
            <div className="flex justify-between gap-3">
              <div>
                <h3 className="font-bold text-white">{review.name}</h3>
                <p className="text-xs text-emeraldLux-400">{review.role}</p>
              </div>
              <span className="text-champagne-400">{'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</span>
            </div>
            <p className="text-sm text-[#A1A1AA] leading-relaxed mt-4 whitespace-pre-line">{review.message}</p>
            <div className="text-[11px] text-[#71717A] mt-4">{review.date}</div>
            {admin && (
              <div className="flex gap-2 mt-3">
                <AdminButton onClick={() => onEditEntry('reviews', review)}>Edit</AdminButton>
                <AdminButton onClick={() => toggleReview(review)}>{review.hidden ? 'Tampilkan' : 'Sembunyikan'}</AdminButton>
                <AdminButton danger onClick={() => onDeleteEntry('reviews', review)}>Hapus</AdminButton>
              </div>
            )}
          </article>
        ))}
      </div>
      <form onSubmit={submitReview} className="lux-card rounded-2xl p-5 space-y-3">
        <h3 className="font-syne font-bold text-white">Tulis Ulasan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={reviewDraft.name} onChange={(event) => setReviewDraft({ ...reviewDraft, name: event.target.value })} placeholder="Nama" className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
          <input value={reviewDraft.role} onChange={(event) => setReviewDraft({ ...reviewDraft, role: event.target.value })} placeholder="Peran / kolaborasi" className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
        </div>
        <div className="flex gap-1" aria-label="Pilih rating">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button key={rating} type="button" onClick={() => setReviewDraft({ ...reviewDraft, rating })} className={`text-xl ${rating <= reviewDraft.rating ? 'text-champagne-400' : 'text-zinc-600'}`}>★</button>
          ))}
        </div>
        <textarea required value={reviewDraft.message} onChange={(event) => setReviewDraft({ ...reviewDraft, message: event.target.value })} rows="3" placeholder="Ceritakan pengalaman kolaborasi..." className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Kirim Ulasan</button>
      </form>
    </div>
  );
}
