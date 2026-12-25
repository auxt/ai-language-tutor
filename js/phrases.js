// Phrase sets: Slovak (native) -> one target language at a time. Each language lives in
// js/lang/<id>.js with the same five topics. Every line still needs a check by a
// native speaker before the sets grow.
//
// A phrase: { id, topic, level, lang, code, tl, tr, sk, note }
//   tl   target-language text, exactly as spoken
//   tr   transliteration for non-Latin scripts (shown on screen, never spoken)
//   sk   Slovak text, exactly as spoken (no slashes, brackets or alternatives; the word
//        list is the exception, see spoken())
//   note optional usage hint for the Slovak side, shown on screen only (for the
//        film lines: the film or series and year)
//   code language code for voices and recognition; a pack can override it per topic
//        (topicCodes), e.g. Egyptian Arabic for the Arabic film lines
// Ids: Spanish keeps `<topic>-NN` so earlier progress still matches; other languages
// use `<lang>-<topic>-NN`.
import es from './lang/es.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import ar from './lang/ar.js';
import ru from './lang/ru.js';
import en from './lang/en.js';
import it from './lang/it.js';

export const TOPICS = [
  { id: 'basics', sk: 'Pozdravy a základy' },
  { id: 'cafe', sk: 'Kaviareň a reštaurácia' },
  { id: 'travel', sk: 'Cestovanie a orientácia' },
  { id: 'shopping', sk: 'Nakupovanie' },
  { id: 'smalltalk', sk: 'Rozhovor o sebe' },
  { id: 'numbers', sk: 'Čísla, čas a dátumy' },
  { id: 'family', sk: 'Rodina a vzťahy' },
  { id: 'home', sk: 'Bývanie a domácnosť' },
  { id: 'work', sk: 'Práca a kancelária' },
  { id: 'health', sk: 'Zdravie a lekár' },
  { id: 'food', sk: 'Jedlo a varenie' },
  { id: 'hobbies', sk: 'Voľný čas a záľuby' },
  { id: 'weather', sk: 'Počasie a príroda' },
  { id: 'city', sk: 'Mesto, banka a úrady' },
  { id: 'tech', sk: 'Telefón a internet' },
  { id: 'feelings', sk: 'Pocity a názory' },
  { id: 'emergency', sk: 'Problémy a núdzové situácie' },
  { id: 'social', sk: 'Pozvania a stretnutia' },
  { id: 'school', sk: 'Škola a učenie sa' },
  { id: 'words', sk: 'Slovná zásoba (3 000 slov)' },
  { id: 'quotes', sk: 'Slávne vety z filmov a seriálov' },
];

export const LANGS = [es, de, fr, ar, ru, en, it];
// Topic names for the extra topics and the word list live next to them (generated blocks).
for (const L of LANGS) Object.assign(L.topics, L.extraTopics || {}, L.wordsTopic ? { words: L.wordsTopic } : {});

export const LEVELS = [
  { id: 'A1', sk: 'A1 – začiatočník: pozdravy a najjednoduchšie vety' },
  { id: 'A2', sk: 'A2 – mierne pokročilý: bežné situácie' },
  { id: 'B1', sk: 'B1 – stredne pokročilý: vysvetliť, poprosiť, posťažovať sa' },
  { id: 'B2', sk: 'B2 – pokročilý: názory, podmienky, vyjednávanie' },
  { id: 'C1', sk: 'C1 – veľmi pokročilý: nuansy, idiómy, diplomacia' },
];

// The starter sets (A1/A2): short lines (up to 3 Slovak words) count as A1, longer as
// A2. B1–C1 come from each pack's `levels` block; the later topics come from its
// `extra` block with an explicit level for every line. Film lines have no level.
const baseLevel = (sk) => (sk.split(/\s+/).length <= 3 ? 'A1' : 'A2');

function rows(L, topic, list, level, idPrefix) {
  return list.map((row, i) => {
    const [tl, tr, sk, note] = L.translit ? row : [row[0], '', row[1], row[2]];
    const n = String(i + 1).padStart(2, '0');
    return {
      id: `${idPrefix}${topic}-${n}`,
      topic, lang: L.id, code: L.topicCodes?.[topic] || L.code, tl, tr: tr || '', sk, note: note || '',
      level: topic === 'quotes' ? '' : level || baseLevel(sk),
    };
  });
}

// The word list (topic 'words'): one word per item, most frequent first. The level comes
// from the rank: words 1–500 are A1, 501–1200 A2, 1201–2000 B1, 2001–3000 B2. Ids are
// `w-0001` (Spanish) or `<lang>-w-0001`, so editing a word keeps its progress.
const WORD_LEVELS = [[500, 'A1'], [1200, 'A2'], [2000, 'B1'], [Infinity, 'B2']];
const wordLevel = (i) => WORD_LEVELS.find(([n]) => i < n)[1];

function wordRows(L, pre) {
  return (L.words || []).map((row, i) => {
    const [tl, tr, sk, note] = L.translit ? row : [row[0], '', row[1], row[2]];
    return {
      id: `${pre}w-${String(i + 1).padStart(4, '0')}`,
      topic: 'words', lang: L.id, code: L.code, tl, tr: tr || '', sk, note: note || '', level: wordLevel(i),
    };
  });
}

// What a voice should say for a line: word-list entries show gender marks "(m.)" and
// alternatives "el / la" on screen; spoken they become "el, la".
export const spoken = (text) => text.replace(/\s*\([^)]*\)/g, '').replace(/\s*\/\s*/g, ', ').trim();

function build(L) {
  const pre = L.id === 'es' ? '' : `${L.id}-`;
  const base = Object.entries(L.phrases).flatMap(([topic, list]) => rows(L, topic, list, null, pre));
  const leveled = (block) => Object.entries(block || {}).flatMap(([level, topics]) =>
    Object.entries(topics).flatMap(([topic, list]) => rows(L, topic, list, level, `${pre}${level.toLowerCase()}-`)));
  // levels: B1–C1 of the first five topics; extra: the later topics, every level A1–C1.
  return [...base, ...leveled(L.levels), ...leveled(L.extra), ...wordRows(L, pre)];
}

// The current target language. Live bindings: importers always see the current set.
export let LANG = es;
export let PHRASES = build(es);

export function setLanguage(id) {
  const next = LANGS.find((l) => l.id === id) || es;
  if (next !== LANG) { LANG = next; PHRASES = build(next); }
  return LANG;
}

// Every phrase of every language (used by tools/make_audio.py).
export const allPhrases = () => LANGS.flatMap(build);
