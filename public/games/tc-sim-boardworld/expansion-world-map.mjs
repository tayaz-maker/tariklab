import { neighborhoodName as localizedNeighborhood } from "./expansion-geography.mjs";
import { REGIONS } from "./expansion-world.mjs";
import { CITY_GEO, GEO_ATTRIBUTION } from "./expansion-geo-districts.mjs";

// Real district geography (OpenStreetMap-derived). District selection only changes
// the inspection panel; travel always goes through the simulation's action resolver.

// Zoom/pan survives the app's full re-render: one view per city.
const views = new Map();
const DEFAULT_ZOOM = { istanbul: 1.9, ankara: 1, izmir: 1 };
const MAX_ZOOM = 6;

function geoSize(city) {
  const [, , w, h] = CITY_GEO[city].viewBox.split(" ").map(Number);
  return { w, h };
}

function clampView(city, v) {
  const { w, h } = geoSize(city);
  const z = Math.min(MAX_ZOOM, Math.max(1, v.z));
  const vw = w / z, vh = h / z;
  return { z, x: Math.min(w - vw, Math.max(0, v.x)), y: Math.min(h - vh, Math.max(0, v.y)) };
}

function centeredView(city, [cx, cy], z) {
  const { w, h } = geoSize(city);
  return clampView(city, { z, x: cx - w / z / 2, y: cy - h / z / 2 });
}

function viewFor(city, focusId) {
  if (!views.has(city)) {
    const focus = CITY_GEO[city].districts[focusId]?.label;
    const { w, h } = geoSize(city);
    views.set(city, centeredView(city, focus || [w / 2, h / 2], DEFAULT_ZOOM[city] || 1));
  }
  return views.get(city);
}

function viewBoxOf(city, v) {
  const { w, h } = geoSize(city);
  return `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${(w / v.z).toFixed(1)} ${(h / v.z).toFixed(1)}`;
}

export function renderWorldMap({view, actions, actionCard, esc, language, selectedDistrict, localize}) {
  const l = (tr,en,pl) => ({tr,en,pl}[language] || tr);
  const {place, districts, neighborhoods} = view.districts;
  const selected = districts.find(d => d.id === selectedDistrict) || districts.find(d => d.id === place.districtId);
  const city = selected.cityId;
  const cityName = REGIONS[city].name;
  const travel = selected.id === place.districtId ? null : selected.cityId !== place.cityId
    ? actions.find(a => a.id === `world:move:${selected.cityId}`)
    : actions.find(a => a.id === `district:travel:${selected.id}` || a.id === `travel:${selected.id}`);
  const local = selected.id === place.districtId;
  const visits = local ? actions.filter(a => /^(district:)?visit:/.test(a.id) && selected.venues.some(v => a.id.endsWith(v.id))) : [];
  const group = districts.filter(d => d.cityId === city);
  const currentVenue = districts.find(d => d.id === place.districtId)?.venues.find(v => v.id === place.venueId);
  const neighborhoodName = n => n.fictional ? (n.en ? `${localizedNeighborhood(n, language)} ${l('(kurgusal)','(fictional)','(fikcyjna)')}` : l('Oyun mahallesi (kurgusal)','Game neighborhood (fictional)','Dzielnica gry (fikcyjna)')) : n.name;
  const currentNeighborhood = neighborhoods.find(n => n.id === place.neighborhoodId);
  const places = neighborhoods.filter(n => n.districtId === selected.id).map(n => {
    const venues = selected.venues.filter(v => v.neighborhoodId === n.id);
    if (!venues.length) return '';
    return `<section><h5>${esc(neighborhoodName(n))}</h5><ul>${venues.map(v => {
      const visit = visits.find(a => a.id.endsWith(v.id));
      const here = local && place.venueId === v.id;
      return `<li><strong>${esc(localize(v.name, language))}</strong>${here ? ` · ${l('Buradasın','You are here','Jesteś tutaj')}` : ''}${visit ? actionCard(visit, true) : ''}</li>`;
    }).join('')}</ul></section>`;
  }).join('');

  const geo = CITY_GEO[city];
  const hereInCity = place.cityId === city;
  const v = viewFor(city, hereInCity ? place.districtId : selected.id);
  const number = id => String(group.findIndex(d => d.id === id) + 1).padStart(2, '0');
  const hereLabel = hereInCity ? geo.districts[place.districtId]?.label : null;
  const selLabel = geo.districts[selected.id]?.label;
  const route = hereLabel && selLabel && !local
    ? (() => { const [x1,y1]=hereLabel,[x2,y2]=selLabel, mx=(x1+x2)/2-(y2-y1)*.18, my=(y1+y2)/2+(x2-x1)*.18; return `<path class="geo-route" d="M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}"/>`; })()
    : '';
  const context = geo.context.map(c => `<path class="geo-context" d="${c.d}"><title>${esc(c.name)}</title></path>`).join('');
  const contextLabels = geo.context.filter(c => c.label).map(c => `<g transform="translate(${c.label[0]} ${c.label[1]})"><g class="geo-scale"><text class="geo-context-label">${esc(c.name)}</text></g></g>`).join('');
  const shapes = group.map(d => {
    const g = geo.districts[d.id];
    if (!g) return '';
    const cls = `geo-district${d.id === selected.id ? ' selected' : ''}${d.id === place.districtId ? ' here' : ''}`;
    return `<path class="${cls}" d="${g.d}" data-geo-district="${esc(d.id)}"><title>${esc(d.name)}</title></path>`;
  }).join('');
  const labels = group.map(d => {
    const g = geo.districts[d.id];
    if (!g) return '';
    const [x, y] = g.label;
    const cls = `geo-label${d.id === selected.id ? ' selected' : ''}${d.id === place.districtId ? ' here' : ''}`;
    return `<g class="${cls}" transform="translate(${x} ${y})" data-geo-district="${esc(d.id)}"><g class="geo-scale"><circle class="geo-badge" r="11"/><text class="geo-num" y="4">${number(d.id)}</text><text class="geo-name" y="27">${esc(d.name)}</text></g></g>`;
  }).join('');
  const otherCity = hereInCity ? '' : `<p class="geo-elsewhere">${l(`Şu an ${REGIONS[place.cityId].name}'dasın.`, `You are in ${REGIONS[place.cityId].name}.`, `Jesteś w: ${REGIONS[place.cityId].name}.`)}</p>`;
  const chips = group.map((d,i)=>`<button data-world-district="${esc(d.id)}" class="world-node ${d.id===selected.id?'selected':''} ${d.id===place.districtId?'here':''}" aria-pressed="${d.id===selected.id}"><span>${String(i+1).padStart(2,'0')}</span>${esc(d.name)}${d.id===place.districtId?` <small>${l('Buradasın','You are here','Jesteś tutaj')}</small>`:''}</button>`).join('');

  return `<section class="world-map" aria-label="${l('Dünya haritası','World map','Mapa świata')}"><div class="world-map-heading"><h2>${l('Dünyayı keşfet','Explore the world','Odkrywaj świat')}</h2></div><nav class="world-cities" aria-label="${l('Şehir seç','Select city','Wybierz miasto')}">${Object.entries(REGIONS).map(([id,{name}]) => `<button class="${id===city?'active':''}" data-world-district="${esc(districts.find(d=>d.cityId===id).id)}" ${id===city?'aria-current="true"':''}>${esc(name)} <small>${districts.filter(d=>d.cityId===id).length}</small></button>`).join('')}</nav><div class="world-map-layout"><div class="world-network" aria-label="${esc(cityName)}"><div class="world-nodes">${chips}</div><div class="geo-frame" data-geo-city="${city}"><svg class="geo-map" viewBox="${viewBoxOf(city, v)}" style="--z:${v.z.toFixed(3)}" role="img" aria-label="${esc(cityName)} ${l('ilçe haritası','district map','mapa dzielnic')}"><rect class="geo-water" x="-2000" y="-2000" width="6000" height="6000"/>${context}${shapes}${route}${contextLabels}${labels}</svg><div class="geo-title">${esc(cityName)}<small>${group.length} ${l('oynanabilir ilçe','playable districts','dzielnic do gry')}</small></div><div class="geo-controls"><button type="button" data-geo-zoom="in" aria-label="${l('Yakınlaştır','Zoom in','Przybliż')}">+</button><button type="button" data-geo-zoom="out" aria-label="${l('Uzaklaştır','Zoom out','Oddal')}">−</button><button type="button" data-geo-zoom="fit" aria-label="${l('Tüm şehri göster','Show whole city','Pokaż całe miasto')}">⤢</button></div><div class="geo-credit">${esc(GEO_ATTRIBUTION)}</div></div>${otherCity}</div><aside class="world-inspector"><p>${l("Şu an", "Currently", "Obecnie")}: ${esc(districts.find(d => d.id === place.districtId)?.name || "")}${currentNeighborhood ? ` · ${esc(neighborhoodName(currentNeighborhood))}` : ""}${currentVenue ? ` · ${esc(localize(currentVenue.name, language))}` : ""}</p><h3>${esc(selected.name)}</h3><h4>${l('Mahalleler ve mekânlar','Neighborhoods and places','Okolice i miejsca')}</h4>${places}${travel ? `${selected.cityId!==place.cityId?`<p>${l('Önce şehir merkezine yolculuk et; ardından ilçeni seç.','Travel to the city hub first, then select your district.','Najpierw podróżuj do centrum miasta, a potem wybierz dzielnicę.')}</p>`:''}${actionCard(travel,true)}` : ''}</aside></div></section>`;
}

// ---- Interaction: zoom buttons, wheel, drag/pinch pan. Installed once. ----
let dragMoved = false;
/** True when the last pointer gesture on the map was a pan, so the click must not select. */
export function geoPointerWasPan() { const moved = dragMoved; dragMoved = false; return moved; }
globalThis.__boardworldGeoPan = geoPointerWasPan;

function syncScale(svg) {
  const city = svg.closest(".geo-frame")?.dataset.geoCity;
  const v = city && views.get(city);
  const width = svg.getBoundingClientRect().width;
  if (!v || !width) return;
  const { w, h } = geoSize(city);
  const r = svg.getBoundingClientRect();
  const s = Math.min(r.width / (w / v.z), r.height / (h / v.z));
  svg.style.setProperty("--k", (1 / s).toFixed(4));
  svg.classList.toggle("geo-dense", s < 1.15);
}

function applyView(frame, city, v) {
  views.set(city, v);
  const svg = frame.querySelector("svg.geo-map");
  svg.setAttribute("viewBox", viewBoxOf(city, v));
  svg.style.setProperty("--z", v.z.toFixed(3));
  syncScale(svg);
}

function zoomAt(frame, factor, clientX, clientY) {
  const city = frame.dataset.geoCity;
  const svg = frame.querySelector("svg.geo-map");
  const v = views.get(city);
  const { w, h } = geoSize(city);
  const r = svg.getBoundingClientRect();
  // Map client point to user space (preserveAspectRatio xMidYMid meet).
  const vw = w / v.z, vh = h / v.z, s = Math.min(r.width / vw, r.height / vh);
  const ox = r.left + (r.width - vw * s) / 2, oy = r.top + (r.height - vh * s) / 2;
  const px = clientX == null ? v.x + vw / 2 : v.x + (clientX - ox) / s;
  const py = clientY == null ? v.y + vh / 2 : v.y + (clientY - oy) / s;
  const z = Math.min(MAX_ZOOM, Math.max(1, v.z * factor));
  const nvw = w / z, nvh = h / z;
  applyView(frame, city, clampView(city, { z, x: px - (px - v.x) * (nvw / vw), y: py - (py - v.y) * (nvh / vh) }));
}

if (typeof document !== "undefined" && !globalThis.__boardworldGeoInstalled) {
  globalThis.__boardworldGeoInstalled = true;
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-geo-zoom]");
    if (!button) return;
    const frame = button.closest(".geo-frame");
    const city = frame.dataset.geoCity;
    event.stopPropagation();
    if (button.dataset.geoZoom === "fit") applyView(frame, city, clampView(city, { z: 1, x: 0, y: 0 }));
    else zoomAt(frame, button.dataset.geoZoom === "in" ? 1.5 : 1 / 1.5);
  }, true);
  document.addEventListener("wheel", (event) => {
    const frame = event.target.closest?.(".geo-frame");
    if (!frame) return;
    event.preventDefault();
    zoomAt(frame, Math.exp(-event.deltaY * 0.0015), event.clientX, event.clientY);
  }, { passive: false });
  const syncAll = () => document.querySelectorAll("svg.geo-map").forEach(syncScale);
  new MutationObserver(syncAll).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("resize", syncAll);
  const pointers = new Map();
  let start = null;
  document.addEventListener("pointerdown", (event) => {
    const frame = event.target.closest?.(".geo-frame");
    if (!frame || event.target.closest("[data-geo-zoom]")) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const city = frame.dataset.geoCity;
    start = { frame, city, view: { ...views.get(city) }, pts: new Map([...pointers].map(([k, p]) => [k, { ...p }])), travel: 0 };
    dragMoved = false;
  });
  document.addEventListener("pointermove", (event) => {
    if (!start || !pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const { frame, city, view } = start;
    const svg = frame.querySelector("svg.geo-map");
    const { w, h } = geoSize(city);
    const r = svg.getBoundingClientRect();
    const s = Math.min(r.width / (w / view.z), r.height / (h / view.z));
    const now = [...pointers.values()], was = [...pointers.keys()].map(k => start.pts.get(k)).filter(Boolean);
    if (now.length !== was.length || !now.length) return;
    const avg = ps => ({ x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length });
    const a = avg(now), b = avg(was);
    start.travel = Math.max(start.travel, Math.hypot(a.x - b.x, a.y - b.y));
    if (start.travel < 6) return;
    dragMoved = true;
    let z = view.z;
    if (now.length === 2) {
      const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      z = Math.min(MAX_ZOOM, Math.max(1, view.z * d(now[0], now[1]) / Math.max(1, d(was[0], was[1]))));
    }
    applyView(frame, city, clampView(city, { z, x: view.x - (a.x - b.x) / s + (w / view.z - w / z) / 2, y: view.y - (a.y - b.y) / s + (h / view.z - h / z) / 2 }));
  });
  const end = (event) => { pointers.delete(event.pointerId); if (!pointers.size) start = null; else if (start) { start.view = { ...views.get(start.city) }; start.pts = new Map([...pointers].map(([k, p]) => [k, { ...p }])); } };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
}
