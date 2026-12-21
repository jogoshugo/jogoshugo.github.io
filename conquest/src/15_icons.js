// ---------- line icons (24x24, drawn in currentColor) ----------
const ICONS={
  gold:'<circle cx="12" cy="12" r="8.5" fill="#e2b04a" stroke="none"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#7a5a12" stroke-width="1.6"/>',
  troops:'<path d="M5 19l7-14 7 14-7-3.5z" fill="currentColor" stroke="none"/>',
  land:'<path d="M3.5 6.5l5-2 7 2 5-2v13l-5 2-7-2-5 2z M8.5 4.5v13 M15.5 6.5v13"/>',
  market:'<ellipse cx="12" cy="17.5" rx="7" ry="2.5"/><path d="M5 17.5v-3c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v3"/><ellipse cx="12" cy="10.5" rx="7" ry="2.5"/><path d="M5 10.5v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4"/>',
  barracks:'<path d="M3 20L12 4l9 16z M12 11v9 M8 20l4-9 4 9"/>',
  walls:'<path d="M4 20V8h3v3h3V8h4v3h3V8h3v12z M10 20v-4a2 2 0 0 1 4 0v4"/>',
  swords:'<path d="M4 4l10 10 M14 14l2 2 M4 4h3l9 9 M20 4L10 14 M10 14l-2 2 M20 4h-3l-9 9 M6 18l-2 2 M18 18l2 2 M15 17l3-3 M9 17l-3-3"/>',
  shield:'<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/>',
  coins:'<circle cx="9" cy="10" r="5"/><circle cx="15" cy="14" r="5"/>',
  crown:'<path d="M4 17l-1-9 5 4 4-6 4 6 5-4-1 9z" fill="#e2b04a" stroke="#3a2a08"/>',
  pause:'<path d="M8 5v14 M16 5v14" stroke-width="3"/>',
  menu:'<path d="M4 7h16 M4 12h16 M4 17h16" stroke-width="2.4"/>',
  zin:'<path d="M12 5v14 M5 12h14" stroke-width="2.4"/>',zout:'<path d="M5 12h14" stroke-width="2.4"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17 M12 3.5c3 3 3 14 0 17 M12 3.5c-3 3-3 14 0 17"/>',
  route:'<path d="M4 18c4 0 4-12 8-12s4 12 8 12" stroke-dasharray="2 3"/><circle cx="4" cy="18" r="1.8"/><path d="M17 15l3 3-3 3"/>',
  storm:'<path d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z M12 15l-2 4h3l-2 4"/>',
  dove:'<path d="M3 13c4 0 6-2 8-6 1 3 0 5-1 6 3 0 6-1 9-4 0 5-4 9-10 9l-3 3-1-4c-1 0-2-2-2-4z"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
};
const icon=(n,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
