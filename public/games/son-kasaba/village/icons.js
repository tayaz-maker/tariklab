// Small line drawings for the buttons and the pins of the map. 24 by 24, drawn with the
// text colour of whatever they sit in.
const draw = (d, extra = "") => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/>${extra}</svg>`;
/** One for every building of the game. */
export const PLACE_ICONS = {
  hall: draw("M4 20h16M5 20V10h14v10M3.5 10 12 4.5 20.5 10M9 20v-6M12 20v-6M15 20v-6"),
  market: draw("M3.5 9h17l-1.6 10.5H5.1zM8 9l3-5M16 9l-3-5M9.5 12.5v3.5M14.5 12.5v3.5"),
  fuel: draw("M4.5 20.5V5.5a1.5 1.5 0 0 1 1.5-1.5h6a1.5 1.5 0 0 1 1.5 1.5v15M3 20.5h12M7 8h4M13.5 12h2a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 0 3 0V9l-3-3"),
  pharmacy: draw("M9 3.5h6V9h5.5v6H15v5.5H9V15H3.5V9H9z"),
  clinic: draw("M12 20.5C5.5 16 3.5 12.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 3.2-2 6.6-8.5 11.1zM12 9.5v5M9.5 12h5"),
  school: draw("M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.6V16c3 2.6 8 2.6 11 0v-4.4M21.5 9.5V15"),
  bus: draw("M5 17V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V17zM5 12h14M7 17v2.5M17 17v2.5M8 14.6h.01M16 14.6h.01"),
  hotel: draw("M3 19V6M3 16.5h18V19M21 16.5V13a2.5 2.5 0 0 0-2.5-2.5H11v6M7 13.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z"),
  workshop: draw("M14 6.5l3.5-3 3.5 3.5-3 3.5zM15.8 8.7 6 18.5a2 2 0 0 1-2.8-2.8L13 5.9"),
  cafe: draw("M4.5 10h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 11.5h1.8a2.2 2.2 0 0 1 0 4.5h-2M8 7c-1-1 1-1.6 0-3M12 7c-1-1 1-1.6 0-3"),
  factory: draw("M3 20V10l5 3.5V10l5 3.5V10l4 3V4h3v16zM7 16.5h.01M11.5 16.5h.01M16 16.5h.01"),
  farms: draw("M12 21V8M12 8c0-2.4 1-4 2.6-5M12 13c-3.4 0-5.3-1.6-5.6-4.6 3.2 0 5.2 1.6 5.6 4.6zM12 13c3.4 0 5.3-1.6 5.6-4.6-3.2 0-5.2 1.6-5.6 4.6zM12 18.5c-3.4 0-5.3-1.6-5.6-4.6 3.2 0 5.2 1.6 5.6 4.6zM12 18.5c3.4 0 5.3-1.6 5.6-4.6-3.2 0-5.2 1.6-5.6 4.6z"),
  heritage: draw("M3.5 20.5v-9A8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 8.5 8.5v9M3 20.5h6M15 20.5h6M8.5 20.5V13a3.5 3.5 0 0 1 7 0v7.5"),
};
/** One for every part of the game. */
export const PART_ICONS = {
  center: draw("M3 20h18M5 20v-7l4-3.4L13 13v7M13 20V9.5l3.5-3 3.5 3V20M8 16h2"),
  agenda: draw("M4 5h16v11H11l-4.5 4V16H4zM12 7.8v3.4M12 13.6h.01"),
  budget: draw("M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM10 17V7.5M7.8 11.6l5.4-2M7.8 14.4l5.4-2M10 17c3.6 0 6-1.6 6-4.4"),
  services: draw("M14.5 5.5a4.5 4.5 0 0 0-5.8 5.8L3.5 16.5l4 4 5.2-5.2a4.5 4.5 0 0 0 5.8-5.8L15.6 12 12 8.4z"),
  business: draw("M4 9.5 5.5 4.5h13L20 9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12.5v7.5h13v-7.5M10 20v-4.5h4V20"),
  population: draw("M3 20v-8l5-4 5 4v8zM15.5 13h6M18.5 10l3 3-3 3"),
  people: draw("M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-4.2 3.6-6.3 7.5-6.3s6.9 2.1 7.5 6.3"),
  groups: draw("M8.5 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM2.5 19c.4-3.4 2.8-5.2 6-5.2s5.6 1.8 6 5.2M16 10.8a2.7 2.7 0 1 0-1-5.2M17 13.7c2.6.3 4.2 2 4.5 5"),
  investors: draw("M3.5 8h17v11.5h-17zM9 8V5.5h6V8M3.5 13h17M12 12v2.4"),
  files: draw("M3.5 19V5.5h6l2 2.5h9V19zM3.5 11.5h17"),
  history: draw("M4 5.5h16v13H4zM4 15l4.5-4.5 4 4L15 12l5 5M15.5 8.8h.01"),
  report: draw("M6 3.5h9l3.5 3.5v13.5H6zM14.5 3.5V7.5h4M9 12.5h6.5M9 16h6.5"),
};
export const MORE = draw("M5 6.5h5.5V12H5zM13.5 6.5H19V12h-5.5zM5 15h5.5v5H5zM13.5 15H19v5h-5.5z");
/** One for every tool of the page. */
export const TOOL_ICONS = {
  watch: draw("M3.5 9V5.5A1.5 1.5 0 0 1 5 4h3.5M15.5 4H19a1.5 1.5 0 0 1 1.5 1.5V9M20.5 15v3.5A1.5 1.5 0 0 1 19 20h-3.5M8.5 20H5a1.5 1.5 0 0 1-1.5-1.5V15M7.5 14.5l3-3 2 2 2-2.5 2.5 3.5"),
  menu: draw("M4.5 11 12 4.8 19.5 11M6.5 9.8V19.5h11V9.8M10 19.5V14h4v5.5"),
  back: draw("M10 6 4.5 11.5 10 17M5 11.5h9.5a5 5 0 0 1 5 5V18"),
};
export const PLAY = draw("M7 4.5v15l12-7.5z");
export const PAUSE = draw("M8 5v14M16 5v14");
export const HOUSE = `<svg class="icon-home" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 7 7 1.6 13 7v6H1z"/><path class="pane" d="M5.4 8h3.2v3H5.4z"/></svg>`;
