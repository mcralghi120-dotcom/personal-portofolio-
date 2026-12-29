export default function AdminButton({ children, onClick, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
        danger
          ? 'border-red-500/40 text-red-400 hover:bg-red-950/60'
          : 'border-line bg-elevated text-emeraldLux-400 hover:border-emeraldLux-500'
      }`}
    >
      {children}
    </button>
  );
}
