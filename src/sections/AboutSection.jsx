import AdminButton from '../components/AdminButton.jsx';
import EditableText from '../components/EditableText.jsx';

const PARAGRAPH_KEYS = [
  ['aboutP1Badge', 'aboutP1Year', 'aboutP1Title', 'aboutP1Body'],
  ['aboutP2Badge', 'aboutP2Year', 'aboutP2Title', 'aboutP2Body'],
];

export default function AboutSection({ admin, texts, aboutChips, onUpdateText, onEditSkills }) {
  return (
    <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        <EditableText value={texts.aboutEyebrow} enabled={admin} onSave={(value) => onUpdateText('aboutEyebrow', value)} className="block text-xs uppercase tracking-[0.24em] text-emeraldLux-400 font-semibold" />
        <EditableText value={texts.aboutTitle} enabled={admin} onSave={(value) => onUpdateText('aboutTitle', value)} as="h2" className="font-syne font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight" />
        <blockquote className="lux-panel p-5 rounded-2xl font-serif italic text-lg text-white">
          <EditableText value={texts.aboutQuote} enabled={admin} onSave={(value) => onUpdateText('aboutQuote', value)} />
        </blockquote>
        <div className="flex flex-wrap gap-2">
          {(aboutChips || []).map((chip) => <span key={chip} className="px-3 py-1.5 rounded-full text-xs bg-card border border-line">{chip}</span>)}
          {admin && <AdminButton onClick={onEditSkills}>Edit Keahlian</AdminButton>}
        </div>
      </div>
      <div className="space-y-4">
        {PARAGRAPH_KEYS.map(([badge, year, title, body]) => (
          <article key={title} className="lux-card rounded-2xl p-5">
            <div className="flex justify-between gap-3 mb-3">
              <EditableText value={texts[badge]} enabled={admin} onSave={(value) => onUpdateText(badge, value)} className="text-xs font-bold text-emeraldLux-400" />
              <EditableText value={texts[year]} enabled={admin} onSave={(value) => onUpdateText(year, value)} className="text-xs text-[#A1A1AA]" />
            </div>
            <EditableText value={texts[title]} enabled={admin} onSave={(value) => onUpdateText(title, value)} as="h3" className="block font-bold text-white mb-2" />
            <EditableText value={texts[body]} enabled={admin} onSave={(value) => onUpdateText(body, value)} as="p" className="text-sm text-[#A1A1AA] leading-relaxed" />
          </article>
        ))}
      </div>
    </section>
  );
}
