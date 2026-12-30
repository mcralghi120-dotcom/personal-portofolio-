import { useEffect, useMemo, useRef, useState } from 'react';
import AdminButton from '../components/AdminButton.jsx';

const EMPTY_DRAFT = { name: '', role: '', rating: 5, message: '' };

export default function ReviewsPanel({ admin, reviews, notify, onSubmitReview, onToggleReview, onEditEntry, onDeleteEntry }) {
  const [reviewDraft, setReviewDraft] = useState(EMPTY_DRAFT);
  const [activePage, setActivePage] = useState(0);
  const [reviewsPerPage, setReviewsPerPage] = useState(1);
  const reviewTrackRef = useRef(null);

  const visibleReviews = useMemo(
    () => reviews.filter((review) => admin || !review.hidden),
    [admin, reviews],
  );
  const reviewPages = useMemo(() => {
    const pages = [];
    for (let index = 0; index < visibleReviews.length; index += reviewsPerPage) {
      pages.push(visibleReviews.slice(index, index + reviewsPerPage));
    }
    return pages;
  }, [reviewsPerPage, visibleReviews]);

  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 639px)');
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const updateReviewsPerPage = () => setReviewsPerPage(mobileQuery.matches ? 1 : desktopQuery.matches ? 3 : 2);
    updateReviewsPerPage();
    mobileQuery.addEventListener('change', updateReviewsPerPage);
    desktopQuery.addEventListener('change', updateReviewsPerPage);
    return () => {
      mobileQuery.removeEventListener('change', updateReviewsPerPage);
      desktopQuery.removeEventListener('change', updateReviewsPerPage);
    };
  }, []);

  useEffect(() => {
    setActivePage((current) => Math.min(current, Math.max(0, reviewPages.length - 1)));
  }, [reviewPages.length]);

  const scrollToPage = (index) => {
    const track = reviewTrackRef.current;
    const page = track?.children[index];
    if (!track || !page) return;
    track.scrollTo({
      left: page.offsetLeft,
      behavior: 'smooth',
    });
    setActivePage(index);
  };

  const updateActivePage = () => {
    const track = reviewTrackRef.current;
    if (!track || !track.children.length) return;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closestPage = 0;
    let closestDistance = Infinity;
    Array.from(track.children).forEach((slide, index) => {
      const bounds = slide.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPage = index;
      }
    });
    setActivePage((current) => (current === closestPage ? current : closestPage));
  };

  const submitReview = async (event) => {
    event.preventDefault();
    try {
      await onSubmitReview(reviewDraft);
      setReviewDraft(EMPTY_DRAFT);
      notify('Terima kasih atas ulasanmu!');
    } catch (error) {
      console.error('Gagal mengirim ulasan ke Supabase:', error);
      notify('Ulasan gagal dikirim. Coba lagi sebentar.', true);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="lux-card rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-display text-xl sm:text-2xl text-emeraldLux-400">{average} / 5 <span className="font-sans text-xs text-[#A1A1AA]">· {visibleReviews.length} Ulasan</span></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm sm:text-lg text-champagne-400" aria-label={`${average} dari 5 bintang`}>★★★★★</div>
          <button type="button" onClick={() => scrollToPage(activePage - 1)} disabled={activePage <= 0} aria-label="Ulasan sebelumnya" className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-line bg-elevated text-white disabled:opacity-40">←</button>
          <button type="button" onClick={() => scrollToPage(activePage + 1)} disabled={activePage >= reviewPages.length - 1} aria-label="Ulasan berikutnya" className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-line bg-elevated text-white disabled:opacity-40">→</button>
        </div>
      </div>
      <div
        ref={reviewTrackRef}
        onScroll={updateActivePage}
        role="region"
        aria-label="Daftar ulasan"
        aria-roledescription="carousel"
        className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-1"
      >
        {visibleReviews.length === 0 && <p className="w-full rounded-2xl border border-line bg-card p-4 text-sm text-[#A1A1AA]">Belum ada ulasan.</p>}
        {reviewPages.map((page, pageIndex) => (
          <div key={page[0].id} role="group" aria-roledescription="slide" aria-label={`Ulasan ${pageIndex * reviewsPerPage + 1}–${pageIndex * reviewsPerPage + page.length}`} className="flex w-full flex-none snap-start gap-4">
            {page.map((review) => (
              <article
                key={review.id}
                style={{ flex: `0 0 calc((100% - ${(reviewsPerPage - 1)}rem) / ${reviewsPerPage})` }}
                className="review-slide lux-card min-w-0 rounded-2xl p-4"
              >
                <div className="review-card-header flex justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="review-card-name font-bold text-white">{review.name}</h3>
                    <p className="review-card-role text-xs text-emeraldLux-400">{review.role}</p>
                  </div>
                  <span className="review-card-rating text-champagne-400">{'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</span>
                </div>
                <p className="review-card-message mt-2 sm:mt-3 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-[#A1A1AA]">{review.message}</p>
                <div className="review-card-date mt-2 sm:mt-3 text-[11px] text-[#71717A]">{review.date}</div>
                {admin && (
                  <div className="review-admin-actions mt-3 flex flex-wrap gap-2">
                    <AdminButton onClick={() => onEditEntry('reviews', review)}>Edit</AdminButton>
                    <AdminButton onClick={() => onToggleReview(review)}>{review.hidden ? 'Tampilkan' : 'Sembunyikan'}</AdminButton>
                    <AdminButton danger onClick={() => onDeleteEntry('reviews', review)}>Hapus</AdminButton>
                  </div>
                )}
              </article>
            ))}
          </div>
        ))}
      </div>
      {reviewPages.length > 1 && (
        <div className="flex justify-center gap-2" aria-label="Pilih slide ulasan">
          {reviewPages.map((page, index) => {
            const first = index * reviewsPerPage + 1;
            const last = first + page.length - 1;
            return (
              <button
                key={page[0].id}
                type="button"
                onClick={() => scrollToPage(index)}
                aria-label={`Tampilkan ulasan ${first}${last > first ? ` sampai ${last}` : ''}`}
                aria-current={activePage === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${activePage === index ? 'w-6 bg-emeraldLux-400' : 'w-2 bg-line hover:bg-emeraldLux-400/60'}`}
              />
            );
          })}
        </div>
      )}
      <form onSubmit={submitReview} className="lux-card rounded-2xl p-5 space-y-3">
        <h3 className="font-syne font-bold text-white">Tulis Ulasan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required maxLength="100" value={reviewDraft.name} onChange={(event) => setReviewDraft({ ...reviewDraft, name: event.target.value })} placeholder="Nama" className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
          <input maxLength="120" value={reviewDraft.role} onChange={(event) => setReviewDraft({ ...reviewDraft, role: event.target.value })} placeholder="Peran / kolaborasi" className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
        </div>
        <div className="flex gap-1" aria-label="Pilih rating">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button key={rating} type="button" onClick={() => setReviewDraft({ ...reviewDraft, rating })} className={`text-xl ${rating <= reviewDraft.rating ? 'text-champagne-400' : 'text-zinc-600'}`}>★</button>
          ))}
        </div>
        <textarea required minLength="3" maxLength="5000" value={reviewDraft.message} onChange={(event) => setReviewDraft({ ...reviewDraft, message: event.target.value })} rows="3" placeholder="Ceritakan pengalaman kolaborasi..." className="w-full px-3 py-2 rounded-lg bg-obsidian border border-line text-white" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-emeraldLux-500 text-obsidian font-bold text-sm">Kirim Ulasan</button>
      </form>
    </div>
  );
}
