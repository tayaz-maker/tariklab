/**
 * One short line for every year of a life: what it was worth and the day that
 * mattered most. The full yearly files keep only the last decades; this ledger
 * keeps all of them, so the end of a life can be read back from the beginning.
 */
const YIL_SINIRI = 90, METIN_SINIRI = 140;
/** Days people talk about years later. Bills, reminders and envelopes are not among them. */
const AGIR = [[/kaybettin|aramızdan|aranızdan|uğurladın|helalleştin/i, 9], [/evlen|nikâh|düğününüz|evlendiniz/i, 8], [/doğdu|bebeğ|çocuğunuz|ebeveyn/i, 8], [/mezun|diploma|programı bitir|belge/i, 7], [/emekli/i, 7], [/nişan|teklif/i, 6], [/taşın|kendi evin|ev aldın|anahtar/i, 6], [/terfi|yeni işin|işe başla|işe girdi|sorumluluk/i, 5], [/asker/i, 5], [/ayrıl|boşan/i, 6], [/tanış|sevgili|ilişki/i, 4], [/barış|yardım|söz/i, 3]];
const HAFIF = /zarf|₺|\bTL\b|bakiye|yılı tamamlandı|icra|haciz|bütçe|asgari|gecik|taksit|borç/i;
export const gunAgirligi = (text) => (HAFIF.test(text) ? 0 : 1 + (AGIR.find(([re]) => re.test(text))?.[1] || 0));

function enOnemli(entry) {
  const list = [...(entry.parenting?.births || []), ...(entry.household?.milestones || []), ...(entry.career?.milestones || []), ...(entry.importantMemories || [])].filter((text) => typeof text === "string" && text);
  const best = list.map((text) => [gunAgirligi(text), text]).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > 3 ? best[1].slice(0, METIN_SINIRI) : "";
}
const satir = (entry) => ({ y: entry.year, s: Math.round(entry.netWorth?.total ?? entry.endingBalance ?? 0), g: enOnemli(entry) });

/** The ledger of this life. Lives saved before it existed start from the yearly files they still have. */
export function omurDefteri(state) {
  const kept = Array.isArray(state.flags?.omur) ? state.flags.omur.filter((row) => Number.isInteger(row?.y) && Number.isFinite(row.s)) : [];
  if (kept.length >= (state.yearlyHistory?.length || 0)) return kept;
  const first = kept[0]?.y ?? Infinity;
  return [...(state.yearlyHistory || []).filter((entry) => entry.year < first).map(satir), ...kept];
}
/** Called when a year is closed, right after its file is stored. */
export function yiliDeftereYaz(state, entry) {
  const rows = omurDefteri(state).filter((row) => row.y !== entry.year);
  rows.push(satir(entry));
  state.flags.omur = rows.slice(-YIL_SINIRI);
}
/** The days worth telling, spread over the life: at most `limit`, never two from the same year. */
export function buyukGunler(state, limit = 8) {
  const rows = omurDefteri(state).filter((row) => row.g).map((row) => ({ yil: row.y, metin: row.g, agir: gunAgirligi(row.g) })), seen = new Set();
  return rows.sort((a, b) => b.agir - a.agir || a.yil - b.yil).filter((row) => !seen.has(row.metin) && seen.add(row.metin)).slice(0, limit).sort((a, b) => a.yil - b.yil);
}
