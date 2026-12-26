import test from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';
import { EVIDENCE_EXCERPTS } from '../src/quran/evidence-excerpts.js';

const css = readText('../src/styles.css', import.meta.url);

test('home and expanded astrolabe keep centered title/status and label/value rows', () => {
  assert.match(css, /html body #instrumentRow #skyPanel :is\(\.astro-top,\.astro-foot\) \.sky-observatory-head,[\s\S]*?flex-direction: column !important;[\s\S]*?align-items: center !important;[\s\S]*?text-align: center !important;/, 'title and status stack centered above the rows');
  assert.match(css, /html body #instrumentRow #skyPanel \.sky-observatory-head :is\(\.sky-observatory-title,\.sky-observatory-note\),[\s\S]*?justify-self: center !important;[\s\S]*?align-self: center !important;[\s\S]*?text-align: center !important;/, 'home title and status are centered');
  assert.match(css, /html body #topbarAstro #skyPanel \.sky-observatory-head :is\(\.sky-observatory-title,\.sky-observatory-note\) \{[\s\S]*?display: block !important;[\s\S]*?justify-self: center !important;[\s\S]*?align-self: center !important;[\s\S]*?text-align: center !important;/, 'expanded title and status are centered');
  assert.match(css, /html body #instrumentRow #skyPanel :is\(#skyPosition,#skyMoonFacts\),[\s\S]*?grid-auto-rows: auto !important;[\s\S]*?gap: \.22rem !important;/, 'info rows keep natural height with one uniform gap');
  assert.match(css, /html body #instrumentRow #skyPanel \.sky-pos-line,[\s\S]*?justify-content: space-between !important;[\s\S]*?gap: 0 \.22rem !important;/, 'info rows use label left and value right');
  assert.match(css, /html body #instrumentRow #skyPanel \.sky-pos-line b,[\s\S]*?text-align: left !important;[\s\S]*?html body #instrumentRow #skyPanel \.sky-pos-line small,[\s\S]*?text-align: right !important;/, 'row label reads left, value reads right');
  assert.match(css, /html body #instrumentRow #skyPanel \.sky-zone-chip,[\s\S]*?justify-content: center !important;[\s\S]*?text-align: center !important;/, 'pause chips stay centered as one group');
});

test('compact home weather keeps a centered summary and label/value readings', () => {
  assert.match(css, /html body #instrumentRow #clockCard #weatherPane \.wx-compact-head \{[\s\S]*?flex-direction: column !important;[\s\S]*?align-items: center !important;[\s\S]*?text-align: center !important;/, 'weather header is centered');
  assert.match(css, /html body #instrumentRow #clockCard #weatherPane \.wx-readings > \.wx-summary \{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0,1fr\)\) !important;[\s\S]*?text-align: center !important;/, 'summary tiles keep two equal centered columns');
  assert.match(css, /html body #instrumentRow #clockCard #weatherPane \.wx-readings \.wx-summary \.wx-tile \{[\s\S]*?justify-content: center !important;[\s\S]*?text-align: center !important;/, 'summary tile text is centered');
  assert.match(css, /html body #instrumentRow #clockCard #weatherPane \.wx-readings \.wx-tiles \.wx-tile \{[\s\S]*?justify-content: space-between !important;[\s\S]*?text-align: left !important;/, 'reading tiles use label left and value right');
});

test('prayer event verses keep only the part that justifies the event, in both languages', () => {
  const quran = JSON.parse(readText('../src/quran/data.json', import.meta.url));
  const verseText = (code, lang) => {
    const [s, a] = code.slice(1).split(':');
    const [from, to = from] = a.split('-').map(Number);
    const start = quran.surahs[Number(s) - 1].start;
    return quran[lang].slice(start + from - 1, start + to).join(' ');
  };
  const keys = Object.keys(EVIDENCE_EXCERPTS);
  assert.ok(keys.length >= 8, 'prayer events with a trimmed verse');
  for (const entry of keys) {
    const [prayer, code] = entry.split('|');
    const full = { en: verseText(code, 'en'), bn: verseText(code, 'bn') };
    const part = EVIDENCE_EXCERPTS[entry];
    for (const lang of ['en', 'bn']) {
      assert.ok(part[lang].length > 30, `${entry} ${lang} is a real passage`);
      assert.ok(full[lang].includes(part[lang]), `${entry} ${lang} comes from its verse`);
      assert.ok(part[lang].length <= full[lang].length, `${entry} ${lang} is not longer than the verse`);
    }
    assert.match(prayer, /^[a-z_]+$/, `${entry} names a prayer event`);
  }
  for (const key of ['qiyam|Q73:20', 'fajr|Q17:78', 'dhuhr|Q17:78']) {
    const [prayer, code] = key.split('|');
    assert.ok(EVIDENCE_EXCERPTS[key].en.length < verseText(code, 'en').length, `${prayer} drops the rest of the verse`);
  }
});
