import { useEffect, useState } from 'react';

export default function PortraitImage({ src, alt, className = '', imageClassName = '', style }) {
  const [status, setStatus] = useState(src ? 'loading' : 'fallback');

  useEffect(() => {
    setStatus(src ? 'loading' : 'fallback');
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-[#0F2C23] ${className}`}>
      {status !== 'loaded' && (
        <div className={`${status === 'loading' ? 'portrait-shimmer' : ''} absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-[0.18em] text-emeraldLux-400`}>
          BangAlghi
        </div>
      )}
      {src && status !== 'fallback' && (
        <img
          src={src}
          alt={alt}
          className={`absolute inset-0 h-full w-full ${imageClassName}`}
          style={style}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('fallback')}
        />
      )}
    </div>
  );
}
