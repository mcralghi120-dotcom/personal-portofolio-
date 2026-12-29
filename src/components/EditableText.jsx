import { useEffect, useRef } from 'react';

/**
 * Teks yang bisa diedit langsung saat Admin Mode aktif.
 * Konten DOM dikelola manual lewat ref supaya ketikan user tidak tertimpa
 * re-render React; nilai dari state hanya disinkronkan saat elemen tidak fokus.
 */
export default function EditableText({ value, enabled, className = '', as: Tag = 'span', onSave }) {
  const ref = useRef(null);
  const initialValue = useRef(value);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (document.activeElement !== element && element.textContent !== (value ?? '')) {
      element.textContent = value ?? '';
    }
  }, [value, enabled]);

  return (
    <Tag
      ref={ref}
      className={className}
      contentEditable={enabled || undefined}
      suppressContentEditableWarning
      data-editable={enabled ? '' : undefined}
      onBlur={enabled ? (event) => {
        const next = event.currentTarget.textContent.trim();
        if (next !== value) onSave(next);
      } : undefined}
    >
      {initialValue.current}
    </Tag>
  );
}
