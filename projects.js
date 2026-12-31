/* Projects. Each one has: text for the page, and a small demo screen for the phone.
   To change the wording of a project, edit the text here. */
const PROJECTS = [
  {
    name: 'Onroadz', icon: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2', color: '#14598C',
    kind: 'Self-drive car rental, Webnox Technologies',
    about: 'Customers choose a car, book it, pay for it and follow it on the map.',
    built: ['Live location tracking and distance calculation', 'Razorpay payments', 'Socket.io updates and push notifications', 'State management with Riverpod'],
    tryit: 'Try it: start the ride and watch the distance grow.',
    store: 'https://play.google.com/store/apps/details?id=com.onroadz.app',
    screen(el) {
      el.innerHTML = `<div class="bar" style="background:#14598C">Your ride</div>
        <div class="fill"><svg viewBox="0 0 294 330" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="294" height="330" fill="#DDEAF1"/><path d="M-10 80H310M-10 210H310M70 -10V340M200 -10V340M-10 300L310 120" stroke="#fff" stroke-width="15"/>
          <rect x="88" y="98" width="94" height="94" rx="5" fill="#C3DCEA"/>
          <path id="ride" d="M70 306V226Q70 210 86 210H184Q200 210 200 194V96Q200 80 216 80H236" fill="none" stroke="#0F2A40" stroke-width="5" stroke-opacity=".25"/>
          <path id="rode" d="M70 306V226Q70 210 86 210H184Q200 210 200 194V96Q200 80 216 80H236" fill="none" stroke="#F2701D" stroke-width="6"/>
          <circle cx="236" cy="80" r="9" fill="#fff" stroke="#0F2A40" stroke-width="4"/>
          <g id="car"><rect x="-15" y="-9" width="30" height="18" rx="6" fill="#0F2A40"/><rect x="0" y="-6.5" width="7" height="13" rx="2" fill="#A9D5EC"/></g></svg></div>
        <div class="sheet"><h4 id="km">0.0 km driven</h4><p>Hatchback, 5 seats</p><button class="act" style="background:#14598C">Start ride</button></div>`;
      const path = el.querySelector('#rode'), car = el.querySelector('#car'), len = path.getTotalLength(), btn = el.querySelector('.act'), km = el.querySelector('#km');
      path.style.strokeDasharray = len + ' ' + len;
      const put = t => {
        const a = path.getPointAtLength(len * t), b = path.getPointAtLength(Math.min(len, len * t + 2)), c = path.getPointAtLength(Math.max(0, len * t - 2));
        car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI})`);
        path.style.strokeDashoffset = len * (1 - t);
        km.textContent = (12.4 * t).toFixed(1) + ' km driven';
      };
      put(0);
      btn.onclick = () => {
        btn.disabled = true; btn.textContent = 'Riding';
        run(el, 4200, put, () => { btn.disabled = false; btn.textContent = 'Ride again'; });
      };
    }
  },
  {
    name: 'StreamX', icon: 'M3 7h11v10H3zM14 11l7-4v10l-7-4', color: '#14598C',
    kind: 'Consultation booking, Webnox Technologies',
    about: 'Customers book a consultant, then meet on a live call with chat, a whiteboard and screen sharing.',
    built: ['Video and audio calls with WebRTC', 'Real-time chat with Socket.io, plus a whiteboard and screen sharing', 'Stripe payments based on the hourly rate', 'Google, Facebook and Twitter login', 'State management with Riverpod'],
    tryit: 'Try it: draw on the whiteboard.',
    screen(el) {
      el.innerHTML = `<div class="bar" style="background:#0F2A40">Whiteboard <span id="t" style="float:right;font-weight:600">00:00</span></div>
        <div class="fill" style="background:#fff"><canvas class="board" aria-label="Whiteboard you can draw on"></canvas>
          <div class="face"><svg viewBox="0 0 84 104" aria-hidden="true"><rect width="84" height="104" fill="#C5E2F3"/><path d="M8 104q0-32 34-32t34 32z" fill="#14598C"/><circle cx="42" cy="48" r="19" fill="#8A5A3C"/><path d="M22 52q-3-28 20-28t20 28q-6-16-20-16t-20 16z" fill="#0F2A40"/></svg></div>
          <p class="hint">Draw here with your finger or mouse</p></div>
        <div class="callbar"><button id="wipe">Clear</button><button class="end" id="end">End call</button></div>`;
      const cv = el.querySelector('canvas'), hint = el.querySelector('.hint'), g = cv.getContext('2d');
      const box = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
      cv.width = box.width * dpr; cv.height = box.height * dpr;
      g.scale(dpr, dpr); g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#14598C';
      const sketch = () => {          // a small starting sketch: phone talks to server
        g.strokeRect(38, 150, 58, 96); g.strokeRect(186, 168, 66, 58);
        g.beginPath(); g.moveTo(106, 188); g.lineTo(174, 188); g.moveTo(163, 179); g.lineTo(174, 188); g.lineTo(163, 197);
        g.moveTo(176, 212); g.lineTo(108, 212); g.moveTo(119, 203); g.lineTo(108, 212); g.lineTo(119, 221); g.stroke();
      };
      sketch();
      let on = false;
      const xy = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * box.width / b.width, (e.clientY - b.top) * box.height / b.height]; };
      cv.onpointerdown = e => { on = true; hint.hidden = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} g.beginPath(); g.moveTo(...xy(e)); };
      cv.onpointermove = e => { if (on) { g.lineTo(...xy(e)); g.stroke(); } };
      cv.onpointerup = cv.onpointercancel = () => { on = false; };
      el.querySelector('#wipe').onclick = () => g.clearRect(0, 0, box.width, box.height);
      const t = el.querySelector('#t'), end = el.querySelector('#end');
      let s = 0;
      const tick = () => { s++; t.textContent = '00:' + String(s % 60).padStart(2, '0'); };
      let id = setInterval(tick, 1000), live = true;
      end.onclick = () => {
        live = !live;
        if (live) { s = 0; t.textContent = '00:00'; id = setInterval(tick, 1000); } else { clearInterval(id); t.textContent = 'Call ended'; }
        end.textContent = live ? 'End call' : 'Call again';
      };
      return () => clearInterval(id);
    }
  },
  {
    name: 'Pristine Pearl', icon: 'M5 14L14 5a3.5 3.5 0 0 1 5 5l-9 9a3.5 3.5 0 0 1-5-5zM9.500 9.500l5 5', color: '#14598C',
    kind: 'Pharma order management, Webnox Technologies',
    about: 'Medical representatives collect orders from doctors and chemists. Stockists review them before they are processed.',
    built: ['Order taking with net, MRP and stockist prices', 'Payment gateway integration', 'Push notifications with Firebase', 'State management with Redux'],
    tryit: 'Try it: change the quantities and send the order.',
    store: 'https://play.google.com/store/apps/details?id=com.pristinepearl.app',
    screen(el) {
      const items = [['Sample tablet A', 'Strip of 10', 42, 6], ['Sample syrup B', '100 ml', 88, 2], ['Sample cream C', '30 g tube', 65, 0], ['Sample drops D', '10 ml', 54, 1]];
      el.innerHTML = `<div class="bar" style="background:#14598C">New order</div><div class="fill" id="list"></div>
        <div class="sheet"><h4 id="sum"></h4><p id="msg">The stockist reviews it next</p><button class="act" style="background:#14598C">Send order</button></div>`;
      const list = el.querySelector('#list'), sum = el.querySelector('#sum'), msg = el.querySelector('#msg'), btn = el.querySelector('.act');
      list.innerHTML = items.map((x, i) => `<div class="row"><span><b>${x[0]}</b><small>${x[1]}, ₹${x[2]}</small></span><span class="step" style="color:#14598C"><button data-i="${i}" data-d="-1" aria-label="Remove one ${x[0]}">−</button><span id="q${i}"></span><button data-i="${i}" data-d="1" aria-label="Add one ${x[0]}">+</button></span></div>`).join('');
      const show = () => {
        items.forEach((x, i) => { el.querySelector('#q' + i).textContent = x[3]; });
        const n = items.reduce((a, x) => a + x[2] * x[3], 0);
        sum.textContent = 'Total ₹' + n.toLocaleString('en-IN');
        btn.disabled = !n; btn.style.opacity = n ? 1 : .5;
      };
      list.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const x = items[b.dataset.i]; x[3] = Math.max(0, x[3] + +b.dataset.d);
        msg.textContent = 'The stockist reviews it next'; btn.textContent = 'Send order'; show();
      };
      btn.onclick = () => { btn.textContent = 'Order sent'; msg.textContent = 'Waiting for the stockist to review'; };
      show();
    }
  },
  {
    name: 'Easy Field Services', icon: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM9 10l2 2 4-4', color: '#14598C',
    kind: 'Field workforce management, Webnox Technologies',
    about: 'One app for people who work outside the office: attendance, leave, tasks, expenses and claims.',
    built: ['Live location tracking on Google Maps with polylines', 'Attendance, leave, tasks, expenses and claims', 'Live chat with Socket.io', 'State management with GetX'],
    tryit: 'Try it: check in, then finish each visit.',
    screen(el) {
      const visits = ['Pump inspection', 'Meter reading', 'Collect signed form'];
      el.innerHTML = `<div class="bar" style="background:#14598C">Today</div>
        <div class="fill"><svg viewBox="0 0 294 170" width="100%" height="178" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="294" height="170" fill="#DDEAF1"/><path d="M-5 50H300M-5 125H300M95 -5V175M215 -5V175" stroke="#fff" stroke-width="12"/><path d="M34 125H95V50H215V125H262" fill="none" stroke="#14598C" stroke-width="5" stroke-opacity=".25"/><path id="way" d="M34 125H95V50H215V125H262" fill="none" stroke="#14598C" stroke-width="6" stroke-linejoin="round" style="transition:stroke-dashoffset .7s"/><g fill="#fff" stroke="#0F2A40" stroke-width="4"><circle cx="34" cy="125" r="8"/><circle cx="95" cy="50" r="8"/><circle cx="215" cy="50" r="8"/><circle cx="262" cy="125" r="8"/></g></svg>
        <div id="v"></div></div>
        <div class="sheet"><h4 id="st">Not checked in</h4><button class="act" style="background:#14598C">Check in</button></div>`;
      const way = el.querySelector('#way'), len = way.getTotalLength(), v = el.querySelector('#v'), st = el.querySelector('#st'), btn = el.querySelector('.act');
      const marks = [0, 136 / len, 256 / len, 1];
      way.style.strokeDasharray = len + ' ' + len;
      let n = -1;
      const show = () => {
        way.style.strokeDashoffset = len * (1 - marks[Math.max(0, n)]);
        way.style.visibility = n > 0 ? 'visible' : 'hidden';
        v.innerHTML = visits.map((x, i) => { const d = i < n; return `<div class="row"><b>${x}</b><span class="tag" style="background:${d ? '#CBE6F6' : '#EEF2F5'};color:${d ? '#0B4A76' : '#42596B'}">${d ? 'Done' : 'To do'}</span></div>`; }).join('');
        st.textContent = n < 0 ? 'Not checked in' : n < 3 ? `Checked in, ${n} of 3 visits done` : 'All visits done';
        btn.textContent = n < 0 ? 'Check in' : n < 3 ? 'Finish next visit' : 'Check out';
      };
      btn.onclick = () => { n = n === 3 ? -1 : n + 1; show(); };
      show();
    }
  },
  {
    name: 'Union Health DFD', icon: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM12 10v5M9.500 12.500h5', color: '#14598C',
    kind: 'Healthcare app, HTC Global Services',
    about: 'I was the Flutter developer on this app. It lets people check in from their phone when they arrive, and keeps their digital reports in one place.',
    built: ['Location-based e-check-in with Google Maps', 'Access with a QR code', 'Digital reports management', 'REST API integration and custom UI animations'],
    tryit: 'Try it: arrive at the building to unlock check-in.',
    screen(el) {
      let cells = '', seed = 7;
      const eye = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { seed = (seed * 73 + 41) % 1009; if (!eye(x, y) && seed % 2) cells += `M${x} ${y}h1v1h-1z`; }
      const eyes = [[0, 0], [14, 0], [0, 14]].map(([x, y]) => `<rect x="${x + .5}" y="${y + .5}" width="6" height="6" fill="none" stroke="#0F2A40"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0F2A40"/>`).join('');
      el.innerHTML = `<div class="bar" style="background:#14598C">E-check-in</div>
        <div class="fill" id="area"><svg viewBox="0 0 294 330" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="294" height="330" fill="#DDEAF1"/><path d="M-5 260H300M60 -5V335M-5 40H300" stroke="#fff" stroke-width="15"/><circle cx="178" cy="150" r="88" fill="#14598C" fill-opacity=".14" stroke="#14598C" stroke-width="2.5" stroke-dasharray="7 6"/><rect x="146" y="118" width="64" height="64" rx="7" fill="#14598C"/><path d="M178 132v36M160 150h36" stroke="#fff" stroke-width="9"/><g id="you"><circle r="17" fill="#14598C" fill-opacity=".25"/><circle r="9" fill="#14598C" stroke="#fff" stroke-width="3"/></g></svg></div>
        <div class="sheet"><h4 id="h">You are on the way</h4><p id="p">Check-in opens inside the circle</p><button class="act" style="background:#14598C">Arrive</button></div>`;
      const you = el.querySelector('#you'), h = el.querySelector('#h'), p = el.querySelector('#p'), btn = el.querySelector('.act'), area = el.querySelector('#area'), map = area.innerHTML;
      const put = t => { const g = area.querySelector('#you'); if (g) g.setAttribute('transform', t < .45 ? `translate(${60} ${310 - t / .45 * 50})` : `translate(${60 + (t - .45) / .55 * 76} ${260 - (t - .45) / .55 * 58})`); };
      put(0);
      let step = 0;
      btn.onclick = () => {
        if (step === 0) { btn.disabled = true; run(el, 1700, put, () => { btn.disabled = false; step = 1; h.textContent = 'You have arrived'; p.textContent = 'You can check in now'; btn.textContent = 'Check in'; }); }
        else if (step === 1) { step = 2; area.innerHTML = `<div style="height:100%;display:grid;place-items:center;background:#fff"><svg viewBox="-1 -1 23 23" width="196" role="img" aria-label="Sample QR pattern"><path d="${cells}" fill="#0F2A40"/>${eyes}</svg></div>`; h.textContent = 'You are checked in'; p.textContent = 'Show this code at the desk'; btn.textContent = 'Start again'; }
        else { step = 0; area.innerHTML = map; put(0); h.textContent = 'You are on the way'; p.textContent = 'Check-in opens inside the circle'; btn.textContent = 'Arrive'; }
      };
    }
  },
  {
    name: 'ServiceFocus', icon: 'M4 5h16v5H4zM4 14h16v5H4zM8 7.500h.01M8 16.500h.01M12 7.500h5M12 16.500h5', color: '#14598C',
    kind: 'IT service and asset management, HTC Global Services',
    about: 'A product that IT teams use to manage assets, events and support. I own its event management and asset modules.',
    built: ['React modules for assets, admin console, CMDB and agent center', 'Live chat with Genesys integration', 'Enhancements and production support', 'App Store and Google Play releases of the mobile app'],
    tryit: 'Try it: tap an event to turn it into a ticket.',
    screen(el) {
      const ev = [['Disk almost full', 'Server 04'], ['Laptop warranty ending', 'Asset 1182'], ['Printer offline', 'Floor 2'], ['Certificate expiring', 'Web gateway']];
      el.innerHTML = `<div class="bar" style="background:#0F2A40">Events</div><div class="fill" id="e"></div><div class="sheet"><h4 id="c"></h4><p>Tap an event to raise a ticket</p></div>`;
      const on = ev.map(() => false), e = el.querySelector('#e'), c = el.querySelector('#c');
      e.innerHTML = ev.map((x, i) => `<button class="row" data-i="${i}" style="width:100%;border-width:0 0 1px;text-align:left;padding:17px 18px"><span><b>${x[0]}</b><small>${x[1]}</small></span><span class="tag"></span></button>`).join('');
      const show = () => {
        e.querySelectorAll('.tag').forEach((t, i) => { t.textContent = on[i] ? 'Ticket raised' : 'New'; t.style.cssText = on[i] ? 'background:#CBE6F6;color:#0B4A76' : 'background:#FFE0CB;color:#8A3703'; });
        const n = on.filter(x => !x).length;
        c.textContent = n ? `${n} new ${n === 1 ? 'event' : 'events'}` : 'Nothing waiting';
      };
      e.onclick = ({ target }) => { const b = target.closest('button'); if (b) { on[b.dataset.i] = !on[b.dataset.i]; show(); } };
      show();
    }
  }
];

// Runs a short animation; jumps to the end if the visitor prefers less motion
function run(el, ms, step, done) {
  const node = el.firstElementChild;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { step(1); done(); return; }
  const t0 = performance.now();
  (function frame(now) {
    if (!node.isConnected) return;               // another app was opened
    const t = Math.min(1, Math.max(0, (now - t0) / ms));
    step(t);
    t < 1 ? requestAnimationFrame(frame) : done();
  })(t0);
}

// The other projects. These have a name card on the phone, not a demo.
// To add details later: put a sentence in "about" and points in "built".
const CI = 'REST API in CodeIgniter 3', NODE = 'REST API in Node.js';
const MORE = [
  ['AVT Ecommerce', '#14598C', 'M4 5h2l2 10h9l2-7H7M9 19h.01M16 19h.01', 'E-commerce app', ['Flutter app']],
  ['Mark Sorting System', '#14598C', 'M5 6h14M5 12h9M5 18h5M18 11v8M15.500 16.500L18 19l2.500-2.500', 'Mark sorting app', ['Flutter app', CI]],
  ['Mahindra Water Utilities', '#14598C', 'M12 4s6 6.500 6 10.500a6 6 0 0 1-12 0C6 10.500 12 4 12 4zM9.500 15a2.500 2.500 0 0 0 2.500 2.500', 'Water utilities app', ['Flutter app']],
  ['Onroadz Staff', '#14598C', 'M6 4h12v16H6zM10 4v2h4V4M12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 17q0-3 3-3t3 3', 'Staff app for the Onroadz car rental', ['Flutter app', CI]],
  ['Alfabiz', '#14598C', 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', 'Mobile app', ['Flutter app']],
  ['Victoria Registration', '#14598C', 'M6 4h12v16H6zM9 9h6M9 13h3M13 17l4-4', 'Registration app', ['Flutter app']],
  ['Victoria Accounts', '#14598C', 'M6 4h12v16H6zM9 8h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', 'Accounts app', ['Flutter app', CI]],
  ['Victoria Quality', '#14598C', 'M12 4l7 3v5c0 5-7 8-7 8s-7-3-7-8V7zM9 12l2 2 4-4', 'Quality app', ['Flutter app', CI]],
  ['Sokya', '#14598C', 'M4 5h16v11h-8l-4 4v-4H4zM12 8v5M9.500 10.500h5', 'Doctor consulting app', ['Flutter app']],
  ['Cocina', '#14598C', 'M5 10h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18M9 7V5M12 7V4M15 7V5', 'E-commerce app', ['Flutter app']],
  ['Multi Monger', '#14598C', 'M4 9l2-4h12l2 4M5 9v10h14V9M4 9h16M10 19v-5h4v5', 'Mobile and web app', ['Flutter app', 'Web version in CodeIgniter', CI]],
  ['Hirebus', '#14598C', 'M5 5h14v12H5zM5 11h14M8 17v2M16 17v2M8 14h.01M16 14h.01', 'Bus hire app', ['Flutter app', NODE, 'Admin site in Bootstrap', 'Vendor and driver apps in React']],
  ['New Source Hub', '#14598C', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 10V5M12 14v5M10 12H5M14 12h5', 'Web app', ['React web app', NODE]],
  ['Road Runner Service', '#14598C', 'M3 8h10v8H3zM13 11h4l3 3v2h-7M7 19h.01M16 19h.01', 'E-commerce site', ['React web app']],
  ['Hirebus Vendor', '#14598C', 'M4 9l2-4h12l2 4M5 9v10h14V9M9 14h6', 'Vendor side of Hirebus', ['React web app']],
  ['Hirebus Driver', '#14598C', 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 12h6M14 12h6M12 14v6', 'Driver side of Hirebus', ['React web app']],
  ['Can maker admin', '#14598C', 'M7 6v12c0 1 2 2 5 2s5-1 5-2V6M12 8c3 0 5-1 5-2s-2-2-5-2-5 1-5 2 2 2 5 2z', 'Private admin app for a can manufacturer', ['React web app', NODE]]
].map(([name, color, icon, about, built]) => ({ name, color, icon, about, built }));

(function () {
  const ALL = PROJECTS.concat(MORE);
  const apps = document.getElementById('apps'), screen = document.getElementById('screen'), detail = document.getElementById('detail');
  const ico = p => `<span class="ico${p.screen ? ' demo' : ''}" style="--c:${p.color}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${p.icon}"/></svg></span>`;
  let leave;

  apps.innerHTML = PROJECTS.map(p => `<button>${ico(p)}<span>${p.name}</span></button>`).join('');
  const picks = [...apps.children];
  picks.forEach((b, i) => { b.onclick = () => open(i); });

  function mark(i) {
    if (leave) leave();
    leave = null;
    picks.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  }

  function home() {
    mark(-1);
    screen.innerHTML = `<div class="launch">${ALL.map(p => `<button>${ico(p)}${p.name}</button>`).join('')}</div>`;
    [...screen.firstElementChild.children].forEach((b, i) => { b.onclick = () => open(i); });
    detail.innerHTML = `<h3>Open any app</h3><p class="kind">Client and product work, 2020 to now</p>
      <ul><li>Flutter apps for car rental, consulting, pharma, field work and healthcare</li><li>React web apps and product modules</li><li>REST APIs in Node.js, CodeIgniter and Laravel</li></ul>
      <p class="tryit">To come back here, tap the bar at the bottom of the phone.</p>`;
  }

  function open(i) {
    const p = ALL[i];
    mark(i);
    if (p.screen) leave = p.screen(screen);
    else screen.innerHTML = `<div class="splash" style="--c:${p.color}">${ico(p)}<h4>${p.name}</h4><p>${p.about}</p></div>`;
    detail.innerHTML = `<h3>${p.name}</h3><p class="kind">${p.kind || 'Built between 2020 and 2023'}</p><p>${p.about}</p><ul>${p.built.map(b => `<li>${b}</li>`).join('')}</ul>${p.tryit ? `<p class="tryit">${p.tryit}</p>` : ''}${p.store ? `<a class="store" href="${p.store}" target="_blank" rel="noopener">See it on Google Play</a>` : ''}`;
  }

  document.getElementById('home').onclick = home;
  home();
})();
