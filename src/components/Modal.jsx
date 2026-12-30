import { useEffect, useRef, useState } from 'react';

export default function Modal({ title, onClose, children, wide = false, expandable = false }) {
  const onCloseRef = useRef(onClose);
  const [expanded, setExpanded] = useState(false);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center ${expanded ? 'p-2' : 'p-4'} bg-black/85 backdrop-blur-md overflow-y-auto`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`lux-panel rounded-2xl p-5 sm:p-6 w-full ${expanded ? 'max-w-none h-[calc(100vh-1rem)] overflow-y-auto' : wide ? 'max-w-3xl' : 'max-w-lg'} my-6 modal-animate`}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 className="text-lg font-syne font-bold text-white">{title}</h2>
          <div className="flex items-center gap-3">
            {expandable && (
              <button type="button" onClick={() => setExpanded((current) => !current)} className="text-xs text-emeraldLux-400 hover:text-white">
                {expanded ? 'Kecilkan' : 'Perbesar'}
              </button>
            )}
            <button type="button" onClick={onClose} className="text-[#A1A1AA] hover:text-white" aria-label="Tutup">×</button>
          </div>
        </div>
        {children}
      </section>
    </div>
  );
}
