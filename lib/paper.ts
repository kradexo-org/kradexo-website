export type QType = 'mcq' | 'short' | 'long' | 'blank' | 'tf' | 'other';
export type Section = { title: string; type: QType; marks: number; attempt: number; lines: number; text: string };
export type Header = { school: string; exam: string; cls: string; subject: string; time: string; max: string; date: string; note: string };
export type Paper = { lang: 'en' | 'hi'; head: Header; sections: Section[]; key: boolean };

export const TYPES: [QType, string][] = [['mcq', 'Multiple choice'], ['short', 'Short answer'], ['long', 'Long answer'], ['blank', 'Fill in the blanks'], ['tf', 'True or false'], ['other', 'Other']];

export const LABELS = {
  en: { time: 'Time', max: 'Maximum marks', cls: 'Class', subject: 'Subject', date: 'Date', name: 'Name', roll: 'Roll no.', section: 'Section', attempt: 'Attempt any', of: 'of', marksEach: 'marks each', markEach: 'mark each', key: 'Answer key', tf: 'True / False', note: 'General instructions' },
  hi: { time: 'समय', max: 'पूर्णांक', cls: 'कक्षा', subject: 'विषय', date: 'दिनांक', name: 'नाम', roll: 'अनुक्रमांक', section: 'खंड', attempt: 'किन्हीं', of: 'में से', marksEach: 'अंक प्रत्येक', markEach: 'अंक प्रत्येक', key: 'उत्तर कुंजी', tf: 'सही / गलत', note: 'सामान्य निर्देश' },
};

export type Q = { text: string; options: string[]; answer: string };
/** A question per line. MCQ: question | option | option | option | option | =B . Others: question => answer. */
export function parseQuestions(s: Section): Q[] {
  return s.text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    let answer = '';
    if (s.type === 'mcq') {
      const p = l.split('|').map(x => x.trim()); const last = p[p.length - 1];
      if (p.length > 1 && /^=/.test(last)) { answer = last.slice(1).trim(); p.pop(); }
      return { text: p[0], options: p.slice(1).filter(Boolean), answer };
    }
    const m = l.split('=>'); if (m.length > 1) { answer = m.slice(1).join('=>').trim(); l = m[0].trim(); }
    return { text: l, options: [], answer };
  });
}

export function totals(p: Paper) {
  const per = p.sections.map(s => { const n = parseQuestions(s).length, count = s.attempt > 0 ? Math.min(s.attempt, n) : n; return { n, count, marks: count * s.marks, bad: s.attempt > n }; });
  return { per, total: per.reduce((a, x) => a + x.marks, 0) };
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const secLetter = (i: number) => String.fromCharCode(65 + i);

export function paperHtml(p: Paper): string {
  const L = LABELS[p.lang], h = p.head, t = totals(p);
  let n = 0, html = '<div class="qp">';
  html += `<div class="hd"><div class="sc">${esc(h.school)}</div><div class="ex">${esc(h.exam)}</div>`
    + `<div class="meta"><span>${L.cls}: ${esc(h.cls)}</span><span>${L.subject}: ${esc(h.subject)}</span><span>${L.time}: ${esc(h.time)}</span><span>${L.max}: ${esc(h.max || String(t.total))}</span><span>${L.date}: ${esc(h.date)}</span></div>`
    + `<div class="nm"><span>${L.name}: <i></i></span><span>${L.roll}: <i class="s"></i></span></div></div>`;
  if (h.note.trim()) html += `<div class="note"><b>${L.note}</b><ol>${h.note.split('\n').filter(x => x.trim()).map(x => `<li>${esc(x.trim())}</li>`).join('')}</ol></div>`;
  p.sections.forEach((s, si) => {
    const qs = parseQuestions(s); if (!qs.length) return;
    const each = s.marks === 1 ? L.markEach : L.marksEach;
    html += `<div class="sec"><div class="st"><b>${L.section} ${secLetter(si)}${s.title ? ' — ' + esc(s.title) : ''}</b><span>${s.attempt > 0 ? `${L.attempt} ${s.attempt} ${L.of} ${qs.length}. ` : ''}${s.marks} ${each}</span></div>`;
    qs.forEach(q => {
      n++;
      html += `<div class="q"><div class="qt"><span class="n">${n}.</span><span class="tx">${esc(q.text)}${s.type === 'tf' ? ` <em>(${L.tf})</em>` : ''}</span><span class="mk">[${s.marks}]</span></div>`;
      if (s.type === 'mcq' && q.options.length) html += `<div class="op">${q.options.map((o, i) => `<span>(${'abcdefgh'[i]}) ${esc(o)}</span>`).join('')}</div>`;
      if (s.lines > 0 && s.type !== 'mcq') html += `<div class="ln">${'<i></i>'.repeat(s.lines)}</div>`;
      html += '</div>';
    });
    html += '</div>';
  });
  html += `<div class="end">— ${p.lang === 'hi' ? 'समाप्त' : 'End of paper'} —</div></div>`;
  if (p.key) {
    n = 0; html += `<div class="qp keyp"><div class="hd"><div class="ex">${L.key}: ${esc(h.subject)} ${esc(h.exam)}</div></div>`;
    p.sections.forEach((s, si) => {
      const qs = parseQuestions(s); if (!qs.length) return;
      html += `<div class="sec"><div class="st"><b>${L.section} ${secLetter(si)}</b></div>`;
      qs.forEach(q => { n++; html += `<div class="q"><div class="qt"><span class="n">${n}.</span><span class="tx">${q.answer ? esc(q.answer) : '<em>—</em>'}</span></div></div>`; });
      html += '</div>';
    });
    html += '</div>';
  }
  return html;
}

export const paperCss = (p = '') => `${p}.qp{width:210mm;min-height:297mm;padding:14mm 16mm;background:#fff;color:#000;font-size:11.5pt;line-height:1.4;font-family:'Noto Sans Devanagari','Nirmala UI','Mangal',system-ui,Arial,sans-serif;page-break-after:always;break-after:page}
${p}.qp:last-child{page-break-after:auto;break-after:auto}
${p}.hd{text-align:center;border-bottom:.4mm solid #000;padding-bottom:3mm;margin-bottom:4mm}.sc{font-size:17pt;font-weight:800}.ex{font-size:13pt;font-weight:600}
${p}.meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2mm 6mm;font-size:10.5pt;margin-top:2mm}
${p}.nm{display:flex;gap:8mm;font-size:10.5pt;margin-top:3mm;text-align:left}.nm span{display:flex;align-items:flex-end;gap:1mm;flex:1}.nm i{flex:1;border-bottom:.3mm solid #000;height:4.5mm}.nm i.s{max-width:30mm}
${p}.note{font-size:10pt;margin-bottom:4mm}.note ol{margin:1mm 0 0;padding-left:6mm}
${p}.sec{margin-top:5mm}.st{display:flex;justify-content:space-between;gap:4mm;border-bottom:.2mm solid #555;margin-bottom:2mm;padding-bottom:1mm;break-after:avoid;page-break-after:avoid}
${p}.q{break-inside:avoid;page-break-inside:avoid;margin:0 0 2.6mm}.qt{display:flex;gap:2mm}.n{min-width:7mm;font-weight:600}.tx{flex:1}.mk{font-size:10pt;white-space:nowrap}
${p}.op{display:grid;grid-template-columns:1fr 1fr;gap:.8mm 6mm;margin:1mm 0 0 9mm}
${p}.ln{margin:1mm 0 0 9mm}.ln i{display:block;border-bottom:.2mm solid #999;height:7mm}
${p}.end{text-align:center;margin-top:8mm;font-size:10pt}`;

export const DEFAULT: Paper = {
  lang: 'en', key: true,
  head: { school: 'Your School Name', exam: 'Unit Test 1', cls: 'VI', subject: 'Science', time: '1 hour', max: '', date: '', note: 'All questions are compulsory unless a choice is given.\nWrite neatly.' },
  sections: [
    { title: 'Multiple choice', type: 'mcq', marks: 1, attempt: 0, lines: 0, text: 'Which gas do plants take in for photosynthesis? | Oxygen | Carbon dioxide | Nitrogen | Hydrogen | =b\nWhich organ pumps blood? | Lungs | Kidney | Heart | Liver | =c' },
    { title: 'Short answer', type: 'short', marks: 2, attempt: 0, lines: 2, text: 'Name two sources of light. => Sun and a lamp\nWhat is a habitat?' },
    { title: 'Long answer', type: 'long', marks: 5, attempt: 1, lines: 5, text: 'Explain how water changes state when it is heated.\nDescribe the parts of a flower.' },
  ],
};
