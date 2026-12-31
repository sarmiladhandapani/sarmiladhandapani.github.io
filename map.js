/* The journey map.
   Draws a simplified map of Tamil Nadu from real longitude/latitude points,
   then moves the marker along the road as you scroll. No map library needed. */
(function () {
  const holder = document.getElementById('map');
  const stops = [...document.querySelectorAll('.stop')];

  const POLLACHI = [77.01, 10.66], COIMBATORE = [76.96, 11.02], CHENNAI = [80.27, 13.08];
  // Main road between the two cities, through Salem and Villupuram
  const ROAD = [COIMBATORE, [77.35, 11.18], [77.72, 11.38], [78.15, 11.66], [78.7, 11.62], [79.29, 11.69], [79.49, 11.94], [79.75, 12.4], [79.98, 12.7], CHENNAI];
  const COAST = [[80.05, 15.2], [80.1, 14.4], [80.25, 13.6], [80.32, 13.2], [80.28, 13.05], [80.2, 12.62], [79.97, 12.2], [79.83, 11.93], [79.76, 11.7], [79.83, 11.35], [79.85, 10.76], [79.86, 10.3], [79.38, 10.32], [79.05, 9.75], [78.95, 9.4], [78.4, 9.1], [78.15, 8.75], [78.1, 8.4], [77.55, 8.08], [76.95, 8.45], [76.5, 9.0], [76.25, 9.95], [75.95, 10.7], [75.75, 11.25], [75.2, 11.95], [74.85, 12.9], [74.4, 14.3], [73.7, 15.6]];
  const LANKA = [[79.95, 9.75], [80.3, 9.75], [80.9, 9.0], [81.3, 8.5], [81.85, 7.4], [81.2, 6.3], [80.2, 6.0], [79.85, 7.0], [79.75, 8.1], [80.05, 9.0]];
  const KAVERI = [[77.8, 11.85], [77.7, 11.4], [78.1, 11.0], [78.7, 10.83], [79.2, 10.95], [79.85, 11.13]];
  const TOWNS = [['Salem', 78.15, 11.66, 0, -16], ['Tiruchirappalli', 78.7, 10.81, 0, 22]];

  // Hill ranges: longitude, latitude, size, tilt
  const HILLS = [[76.65, 11.42, .42, -20], [77.05, 10.25, .5, 10], [77.55, 10.22, .3, 0], [76.2, 12.2, .5, -65], [77.15, 12.0, .36, 20], [78.22, 11.98, .24, 15], [78.75, 12.6, .34, 50], [77.3, 9.3, .34, 75], [78.6, 11.25, .2, 0], [78.7, 13.9, .42, 70]];
  const PLACES = [['2016', 'Pollachi'], ['2020', 'Trade Combat'], ['2021', 'NU Technologies'], ['2021', 'Webnox Technologies'], ['2023', 'HTC Global Services']];
  const hudYear = document.getElementById('hud-year'), hudPlace = document.getElementById('hud-place'), hudDots = document.getElementById('hud-dots');

  let legs = [], marker, last = -1;

  // The same "random" dots every time, so the map does not flicker when resized
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function lights([x, y], n, spread) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283, d = (rnd() + rnd() * rnd()) * spread;
      out += `<circle cx="${(x + Math.cos(a) * d * 1.2).toFixed(1)}" cy="${(y + Math.sin(a) * d).toFixed(1)}" r="${(.7 + rnd() * 1.3).toFixed(1)}" opacity="${(.4 + rnd() * .6).toFixed(2)}"/>`;
    }
    return out;
  }
  // One hill range, drawn as rings like a contour map
  function hill([x, y], size, tilt) {
    return ['#123F60', '#164A6E', '#1B577F', '#226692'].map((c, i) => {
      const r = size * (1 - i * .23), pts = [];
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, w = r * (1 + .17 * Math.sin(a * 3 + x + i * .5)); pts.push([Math.cos(a) * w * 1.35, Math.sin(a) * w * .72]); }
      const mid = pts.map((p, k) => { const q = pts[(k + 1) % 10]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
      return `<path transform="translate(${x} ${y}) rotate(${tilt})" fill="${c}" d="M${mid[9]}${pts.map((p, k) => `Q${p} ${mid[k]}`).join('')}Z"/>`;
    }).join('');
  }
  const windmill = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#E6F4FB" stroke-linecap="round"><path d="M0 0V26" stroke-width="2.6"/><g class="m-blades"><circle r="14" fill="none" stroke="none"/><path d="M0 0V-14M0 0L12.1 7M0 0L-12.1 7" stroke-width="2.4"/></g></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round"><path d="M0 24Q-1 10 3 0" stroke="#7FB6D6" stroke-width="3"/><path d="M3 0Q-6-9-13-1M3 0Q-3-13-10-13M3 0Q9-13 16-10M3 0Q13-7 18 3M3 0Q3-10 4-15" stroke="#A9DCF8" stroke-width="3"/></g>`;
  const boat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 3H15L10 11H-10Z" fill="#FF7A1F"/><path d="M-1 0V-19L-12 0ZM2 0V-15L10 0Z" fill="#fff"/><path d="M-20 15q5-4 10 0t10 0 10 0 10 0" fill="none" stroke="#8CCDEE" stroke-width="1.8"/></g>`;
  const lighthouse = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-24L46-38V-10Z" fill="#FFE9A8" opacity=".5"/><path d="M-5-18H5L8 14H-8Z" fill="#fff"/><path d="M-5.7-10H5.7L6.5-2H-6.5ZM-7.2 6H7.2L8 14H-8Z" fill="#FF7A1F"/><path d="M-5-19V-28H5V-19Z" fill="#fff"/><path d="M-7-28L0-35 7-28Z" fill="#FF7A1F"/></g>`;

  // Smooth curve through points
  function curve(p) {
    let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    return d;
  }
  // Shift a line sideways, so three trips on one road stay visible
  function shift(p, by) {
    return p.map((q, i) => {
      const a = p[i - 1] || q, b = p[i + 1] || q;
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
      const s = i === 0 || i === p.length - 1 ? 0 : by;          // meet again inside each city
      return [q[0] - dy / n * s, q[1] + dx / n * s];
    });
  }

  function draw() {
    const w = holder.clientWidth, h = holder.clientHeight, small = innerWidth <= 1060;
    const box = small ? { x: w * .17, y: h * .2, w: w * .6, h: h * .6 }
                      : { x: w * .53, y: h * .17, w: w * .35, h: h * .62 };
    const k = Math.cos(12 * Math.PI / 180);
    const scale = Math.min(box.w / ((80.27 - 76.96) * k), box.h / (13.08 - 10.66));
    const ox = box.x + (box.w - 3.31 * k * scale) / 2, oy = box.y + (box.h - 2.42 * scale) / 2;
    const at = ([lon, lat]) => [ox + (lon - 76.96) * k * scale, oy + (13.08 - lat) * scale];

    const road = ROAD.map(at), gap = small ? 6 : 9;
    const P = at(POLLACHI), C = at(COIMBATORE), M = at(CHENNAI);
    const lines = [
      curve([P, [P[0] - 8, (P[1] + C[1]) / 2], C]),
      curve(shift(road, -gap)),
      curve([...road].reverse()),
      curve(shift(road, gap))
    ];
    const coast = COAST.map(at);
    const [seaX, seaY] = at([81.0, 11.75]);
    const r = small ? 8 : 12;

    const land = `${curve(coast)}L${coast.at(-1)[0]},-900 L${coast[0][0]},-900Z`, lanka = `${curve(LANKA.map(at))}Z`;
    const k2 = small ? .75 : 1.25;
    seed = 5;
    holder.innerHTML = `<svg viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="g-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F3857"/><stop offset="1" stop-color="#113D5E"/></linearGradient>
        <linearGradient id="g-beam"><stop offset="0" stop-color="#FFF1B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></linearGradient>
        <radialGradient id="g-glow"><stop offset="0" stop-color="#FFB347" stop-opacity=".65"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
        <clipPath id="c-land"><path d="${land}"/></clipPath>
      </defs>
      <rect width="${w}" height="${h}" fill="#061A2D"/>
      ${[[300, '#08213A'], [210, '#0A2A48'], [130, '#0C3558'], [64, '#0F4369'], [22, '#17597F']].map(([sw, c]) => `<path d="${land}${lanka}" fill="none" stroke="${c}" stroke-width="${sw * (small ? .5 : 1)}" stroke-linejoin="round"/>`).join('')}
      <path d="${land}${lanka}" fill="url(#g-land)" stroke="#4FA9CF" stroke-width="1.5"/>
      <g clip-path="url(#c-land)">${HILLS.map(([lo, la, sz, t]) => hill(at([lo, la]), sz * scale, t)).join('')}</g>
      <path class="m-river" d="${curve(KAVERI.map(at))}"/>
      <circle cx="${C[0]}" cy="${C[1]}" r="${scale * .42}" fill="url(#g-glow)"/><circle cx="${M[0]}" cy="${M[1]}" r="${scale * .5}" fill="url(#g-glow)"/><circle cx="${P[0]}" cy="${P[1]}" r="${scale * .2}" fill="url(#g-glow)"/>
      <g fill="#FFE3C2" clip-path="url(#c-land)">${lights(C, small ? 30 : 75, scale * .26)}${lights(M, small ? 45 : 120, scale * .34)}${lights(P, small ? 8 : 20, scale * .1)}${road.slice(1, -1).map(q => lights(q, small ? 5 : 14, scale * .11)).join('')}${lights(at([78.7, 10.81]), small ? 10 : 28, scale * .13)}</g>
      ${lines.map(d => `<path class="m-road" d="${d}"/>`).join('')}
      ${lines.map(d => `<path class="m-done" d="${d}"/>`).join('')}
      ${TOWNS.slice(0, small ? 1 : 2).map(([n, lo, la, dx, dy, an]) => { const [x, y] = at([lo, la]); return `<text class="m-town" x="${x + dx}" y="${y + dy}" text-anchor="${an || 'middle'}">${n}</text>`; }).join('')}
      <text class="m-water" x="${Math.min(seaX, w - 44)}" y="${seaY}" text-anchor="middle">Bay of<tspan x="${Math.min(seaX, w - 44)}" dy="1.2em">Bengal</tspan></text>
      ${(([x, y]) => boat(x, y, k2))(at([80.55, 11.05]))}${small ? '' : (([x, y]) => boat(Math.min(x, w - 50), y, .85))(at([80.95, 12.6]))}
      ${(([x, y]) => windmill(x, y, k2) + windmill(x + 24 * k2, y + 9 * k2, k2 * .8) + (small ? '' : windmill(x - 24, y + 12, .9)))(at(small ? [79.0, 10.35] : [78.05, 10.35]))}
      ${small ? '' : palm(P[0] - 44, P[1] + 2, 1.25) + palm(P[0] - 72, P[1] + 12, 1)}
      ${lighthouse(M[0] + (small ? 24 : 40), M[1] - (small ? 4 : 6), small ? .8 : 1.25)}
      <circle class="m-city" cx="${P[0]}" cy="${P[1]}" r="${r * .75}"/>
      <circle class="m-city" cx="${C[0]}" cy="${C[1]}" r="${r}"/>
      <circle class="m-city" cx="${M[0]}" cy="${M[1]}" r="${r}"/>
      ${label(P, 'Pollachi', 'பொள்ளாச்சி', r * 2.4 + 6, small ? 8 : 6, 'start')}
      ${label(C, 'Coimbatore', 'கோயம்புத்தூர்', small ? Math.max(-12, 54 - C[0]) : -34, small ? -46 : -54, 'middle')}
      ${label(M, 'Chennai', 'சென்னை', small ? -16 : -22, small ? -30 : -38, 'end')}
      <g class="m-me"><circle class="m-pulse" r="${r * 2.6}"/><g transform="scale(${small ? .8 : 1.2})"><path d="M10-5L62-22V22L10 5Z" fill="url(#g-beam)"/><rect x="-16" y="-9" width="32" height="18" rx="7" fill="#FF7A1F" stroke="#fff" stroke-width="2"/><rect x="2" y="-6" width="7" height="12" rx="2.5" fill="#0A2740"/><rect x="-11" y="-5.5" width="5" height="11" rx="2" fill="#0A2740"/></g></g>
    </svg>`;

    legs = [...holder.querySelectorAll('.m-done')].map(el => {
      const len = el.getTotalLength();
      el.style.strokeDasharray = len + ' ' + (len + 20);
      return { el, len };
    });
    marker = holder.querySelector('.m-me');
    last = -1;
    update();
  }

  function label([x, y], en, ta, dx, dy, anchor) {
    return `<text class="m-label" x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${en}</text>
            <text class="m-ta" x="${x + dx}" y="${y + dy + 17}" text-anchor="${anchor}">${ta}</text>`;
  }

  // Which stop are we at? 0 to 5, with fractions while travelling
  function progress() {
    const small = innerWidth <= 1060, mid = small ? innerHeight * .6 : innerHeight * .52;
    const c = stops.map(s => { const b = s.getBoundingClientRect(); return small ? b.top + 60 : b.top + Math.min(b.height, innerHeight) / 2; });
    if (mid <= c[0]) return 0;
    for (let i = 0; i < c.length - 1; i++) {
      if (mid < c[i + 1]) {
        const t = (mid - c[i]) / (c[i + 1] - c[i]);
        const u = Math.max(0, Math.min(1, (t - .15) / .7));      // rest a little at each stop
        return i + u * u * (3 - 2 * u);
      }
    }
    return c.length - 1;
  }

  function update() {
    const p = Math.max(1, progress());
    if (p === last) return;
    last = p;
    const trip = p - 1;                                          // 0 to 4 legs travelled
    const now = Math.min(legs.length - 1, Math.max(0, Math.ceil(trip) - 1));
    legs.forEach(({ el, len }, i) => {
      const done = Math.max(0, Math.min(1, trip - i));
      el.style.strokeDashoffset = len * (1 - done);
      el.style.visibility = done > 0 ? 'visible' : 'hidden';
      el.classList.toggle('m-live', i === now);
    });
    const { el, len } = legs[now], d = Math.max(0, Math.min(1, trip - now)) * len;
    const a = el.getPointAtLength(d), b0 = el.getPointAtLength(Math.max(0, d - 2)), b1 = el.getPointAtLength(Math.min(len, d + 2));
    const angle = Math.atan2(b1.y - b0.y, b1.x - b0.x) * 180 / Math.PI;
    marker.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${angle})`);
    const at = Math.round(trip);
    hudYear.textContent = PLACES[at][0];
    hudPlace.textContent = PLACES[at][1];
    [...hudDots.children].forEach((b, i) => { b.className = i === at ? 'on' : i < at ? 'past' : ''; });
  }

  hudDots.innerHTML = PLACES.map(p => `<button aria-label="Go to ${p[1]}, ${p[0]}"></button>`).join('');
  [...hudDots.children].forEach((b, i) => { b.onclick = () => stops[i + 1].scrollIntoView({ block: 'center' }); });

  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }, { passive: true });
  let size = '';
  new ResizeObserver(() => {
    const s = holder.clientWidth + 'x' + holder.clientHeight;
    if (s !== size) { size = s; draw(); }
  }).observe(holder);
  size = holder.clientWidth + 'x' + holder.clientHeight;
  draw();
})();
