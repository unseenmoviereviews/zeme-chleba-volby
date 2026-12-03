(function () {
const Z = window.ZC;
const { PHOTOS, DISTRICTS, PARTIES, TAGS, POINTS, SLOGANS, LOOK, CHANNELS, ENDORSE, CULTURE, VOTERS, byId } = Z;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const KEY = 'zc-volby-v1';

const STEPS = [
  { id: 'start', label: 'Штаб' }, { id: 'city', label: 'Город' }, { id: 'party', label: 'Партия' },
  { id: 'look', label: 'Образ' }, { id: 'bio', label: 'Биография' }, { id: 'prog', label: 'Программа' },
  { id: 'camp', label: 'Кампания' }, { id: 'vote', label: 'Выборы' }, { id: 'review', label: 'Разбор' }
];

const fresh = () => ({ step: 0, team: '', members: '', party: null, name: '', face: 'm2', outfit: 'shirt', bg: 'center', detail: 'none',
  prof: null, origin: null, points: [], slogan: '', custom: '', channels: Object.fromEntries(CHANNELS.map(c => [c.id, 0])), endorse: [], voted: false });
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.channels) S = Object.assign(fresh(), s); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- рисунки ----------
const SKIN = ['#f1c9a5', '#e8b892', '#f5d3b8', '#dca983'];
const HAIR = ['#3b2a1e', '#6a4a2f', '#a07a4a', '#1f1a17', '#8a4a2a'];
const SHIRTS = ['#9cc3e6', '#c9d6a3', '#e6c79c', '#b8a7d6', '#e3a6a1', '#a6d3c9'];
function hash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }

function avatar(o) {
  const h = hash(o.seed || o.g + o.age);
  const skin = o.skin || SKIN[h % SKIN.length];
  const old = o.age === 'o', mid = o.age === 'm';
  const hair = old ? '#c9c6c0' : (o.hair || (mid ? HAIR[(h >> 3) % 4] : HAIR[(h >> 3) % HAIR.length]));
  const shirt = o.shirt || SHIRTS[(h >> 5) % SHIRTS.length];
  let body = '', hairBack = '', hairFront = '', extra = '';
  if (o.outfit === 'suit') {
    body = `<path d="M18 240C18 188 52 168 100 168S182 188 182 240Z" fill="#1f2d4d"/>
      <path d="M78 168L100 214L122 168Z" fill="#fff"/><path d="M95 176L105 176L108 222L100 232L92 222Z" fill="#a3262a"/>
      <path d="M78 168L100 214L84 240L60 176Z" fill="#283a62"/><path d="M122 168L100 214L116 240L140 176Z" fill="#283a62"/>`;
  } else if (o.outfit === 'work') {
    body = `<path d="M18 240C18 188 52 168 100 168S182 188 182 240Z" fill="#3e5a3b"/>
      <path d="M82 168Q100 186 118 168Z" fill="#8a8f94"/><path d="M100 182V240" stroke="#22331f" stroke-width="3"/>
      <rect x="120" y="198" width="26" height="18" rx="3" fill="#33492f"/><path d="M30 214H60M140 214H170" stroke="#d8b84a" stroke-width="5"/>`;
  } else {
    body = `<path d="M18 240C18 188 52 168 100 168S182 188 182 240Z" fill="${shirt}"/>
      <path d="M80 168L100 190L92 200ZM120 168L100 190L108 200Z" fill="#fff" opacity=".85"/><path d="M100 190V240" stroke="#0002" stroke-width="2"/>`;
  }
  if (o.g === 'f') {
    if (o.age === 'y') hairBack = `<path d="M56 100Q52 40 100 44Q148 40 144 100L150 178Q100 188 50 178Z" fill="${hair}"/>`;
    else hairBack = `<path d="M58 104Q54 44 100 46Q146 44 142 104L140 142Q100 150 60 142Z" fill="${hair}"/>`;
    hairFront = `<path d="M62 92Q66 52 100 52Q136 52 138 92Q120 70 96 74Q78 78 62 92Z" fill="${hair}"/>`;
  } else {
    if (old) hairFront = `<path d="M62 100Q60 70 70 66L72 96ZM138 100Q140 70 130 66L128 96Z" fill="${hair}"/><path d="M72 66Q100 52 128 66Q100 60 72 66Z" fill="${hair}" opacity=".7"/>`;
    else if (mid) hairFront = `<path d="M62 98Q58 54 100 50Q142 54 138 98Q134 74 122 66Q100 62 78 66Q66 74 62 98Z" fill="${hair}"/>`;
    else hairFront = `<path d="M62 96Q56 46 100 46Q146 46 138 96Q132 66 112 62Q96 72 78 64Q66 70 62 96Z" fill="${hair}"/>`;
  }
  let face = `<circle cx="85" cy="104" r="4" fill="#2a211b"/><circle cx="115" cy="104" r="4" fill="#2a211b"/>
    <path d="M77 93Q85 89 93 93M107 93Q115 89 123 93" stroke="${old ? '#9a958e' : hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M98 108Q100 120 96 124Q100 126 104 124" stroke="#0003" stroke-width="2" fill="none"/>
    <path d="M88 133Q100 141 112 133" stroke="#8a3d33" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (old) face += `<path d="M72 116Q76 120 74 126M128 116Q124 120 126 126M84 84Q100 80 116 84" stroke="#0002" stroke-width="2" fill="none"/>`;
  if (o.g === 'm' && old) face += `<path d="M84 128Q100 120 116 128Q100 132 84 128Z" fill="#bdb9b2"/>`;
  if (o.g === 'm' && mid) face += `<path d="M66 116Q70 150 100 152Q130 150 134 116Q130 140 100 142Q70 140 66 116Z" fill="#0001"/>`;
  if (o.g === 'f' && old) face += `<g fill="none" stroke="#5a4a3a" stroke-width="2.5"><circle cx="85" cy="104" r="10"/><circle cx="115" cy="104" r="10"/><path d="M95 104H105"/></g>`;
  if (o.g === 'f') face += `<circle cx="64" cy="118" r="3" fill="#d6b24a"/><circle cx="136" cy="118" r="3" fill="#d6b24a"/>`;
  if (o.detail === 'helmet') extra = `<path d="M18 236Q18 206 46 204Q74 206 74 236Z" fill="#f2c230" stroke="#b58e14" stroke-width="2"/><rect x="14" y="232" width="64" height="6" rx="3" fill="#b58e14"/>`;
  if (o.detail === 'child') extra = `<circle cx="44" cy="186" r="17" fill="${SKIN[(h + 1) % 4]}"/><path d="M30 178Q44 160 58 178Q44 172 30 178Z" fill="#a07a4a"/><path d="M22 240Q24 206 44 204Q64 206 66 240Z" fill="#e3a6a1"/><circle cx="39" cy="186" r="2" fill="#2a211b"/><circle cx="49" cy="186" r="2" fill="#2a211b"/>`;
  if (o.detail === 'book') extra = `<rect x="122" y="196" width="40" height="44" rx="3" fill="#7a3b26" transform="rotate(-8 142 218)"/><rect x="126" y="200" width="32" height="6" fill="#d8b84a" transform="rotate(-8 142 218)"/>`;
  if (o.detail === 'dog') extra = `<ellipse cx="160" cy="226" rx="24" ry="20" fill="#8a5a33"/><ellipse cx="142" cy="214" rx="8" ry="13" fill="#5e3b20"/><ellipse cx="178" cy="214" rx="8" ry="13" fill="#5e3b20"/><circle cx="153" cy="222" r="2.5" fill="#111"/><circle cx="167" cy="222" r="2.5" fill="#111"/><ellipse cx="160" cy="232" rx="5" ry="3.5" fill="#111"/>`;
  return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="портрет">${hairBack}
    <rect x="86" y="140" width="28" height="34" fill="${skin}"/>${body}
    <circle cx="61" cy="108" r="8" fill="${skin}"/><circle cx="139" cy="108" r="8" fill="${skin}"/>
    <ellipse cx="100" cy="104" rx="39" ry="47" fill="${skin}"/>${hairFront}${face}${extra}</svg>`;
}

function candFigure(c) {
  const f = byId(LOOK.face, c.face);
  if (Z.PHOTO_FILES.cand) return `<img src="${src(`img/cand/${c.face}-${c.outfit}.webp`)}" alt="">`;
  return avatar({ g: f.g, age: f.age, outfit: c.outfit, detail: c.detail, seed: 'cand' + c.face, shirt: '#9cc3e6' });
}
function voterFigure(v) {
  if (Z.PHOTO_FILES.voters) return `<img src="${src(`img/voters/${v.id}.webp`)}" alt="">`;
  const age = v.age < 35 ? 'y' : v.age < 58 ? 'm' : 'o';
  const work = /сталевар|Сварщик|Водитель|Фермер|Кладовщик/i.test(v.job) ? 'work' : 'shirt';
  return avatar({ g: v.g, age, outfit: work, seed: v.id });
}
function logo(pid, size = 54) {
  const p = byId(PARTIES, pid);
  return `<svg class="logo" viewBox="0 0 60 60" width="${size}" height="${size}" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="${p.color}"/>
    <circle cx="30" cy="30" r="23" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>
    <text x="30" y="36" text-anchor="middle" font-family="PT Sans Narrow, sans-serif" font-weight="700" font-size="${p.short.length > 1 ? 18 : 22}" fill="#fff">${p.short}</text></svg>`;
}
const src = p => (window.ZC_IMG && window.ZC_IMG[p]) || p;
const photo = key => `url('${PHOTOS[key]}')`;

function poster(c, opts = {}) {
  const p = byId(PARTIES, c.party) || { color: '#555', name: 'Партия не выбрана', id: null };
  const dl = c.detail && c.detail !== 'none' ? lc(byId(LOOK.detail, c.detail).label) : '';
  const det = dl && (c.detail === 'bike' || Z.PHOTO_FILES.cand) ? `<span class="det">${dl}</span>` : '';
  return `<div class="poster" style="--pc:${p.color};background-image:${photo(c.bg)}">
    <div class="shade"></div>
    <div class="slog">${esc(c.slogan || '')}</div>
    ${p.id ? `<div class="num">${logo(p.id, 34)}</div>` : ''}
    <div class="fig">${candFigure(c)}</div>${det}
    <div class="band"><div class="nm">${esc(c.name || 'Имя кандидата')}</div><div class="pt">${esc(p.name)}</div></div></div>`;
}

// ---------- кандидат игрока ----------
function myCand() {
  return { party: S.party, name: S.name, face: S.face, outfit: S.outfit, bg: S.bg, detail: S.detail, prof: S.prof || 'lawyer',
    origin: S.origin || 'center', points: S.points, slogan: S.custom.trim() || S.slogan, channels: S.channels, endorse: S.endorse, me: true };
}
const spent = () => Object.values(S.channels).reduce((a, b) => a + b, 0);
function stepOk(i) {
  switch (STEPS[i].id) {
    case 'start': return S.team.trim().length > 1;
    case 'party': return !!S.party;
    case 'bio': return S.name.trim().length > 2 && S.prof && S.origin;
    case 'prog': return S.points.length === 5 && (S.slogan || S.custom.trim());
    case 'camp': return spent() === 10 && S.endorse.length === 2;
    case 'vote': return S.voted;
    default: return true;
  }
}
const firstBad = () => { for (let i = 0; i < STEPS.length; i++) if (!stepOk(i)) return i; return STEPS.length - 1; };
const locked = () => S.voted;
function act(fn) { return (...a) => { if (locked()) return; fn(...a); save(); render(); }; }

// ---------- экраны ----------
const V = {};

V.start = () => `
  <div class="hero" style="background-image:${photo('panorama')}"><div class="in">
    <div class="small" style="opacity:.85">Республика Земе хлеба (Země chleba) · город Хлебнице</div>
    <h1>Выборы старосты Хлебнице</h1>
    <p>Через две недели город выбирает старосту, главу городского управления. Шесть партий выставили кандидатов. Вы работаете в штабе одной из них.</p>
  </div></div>
  <div class="card">
    <h2>Задача штаба</h2>
    <p>Соберите кандидата, за которого проголосуют жители Хлебнице: выберите партию, внешность, биографию, программу из пяти пунктов, каналы агитации и союзников. Потом пройдут выборы. В 40 000 избирателей входят 16 типичных жителей, у каждого свои заботы, привычки и тип политической культуры.</p>
    <p>Программа должна соответствовать идеологии партии. Если коммунист обещает приватизацию, а зелёный фотографируется в костюме у доменной печи, внимательные избиратели это заметят.</p>
    <p class="mute small">Голосование проходит один раз. После подсчёта откроется разбор: кто за вас проголосовал, кто не пришёл и кто проголосовал назло.</p>
  </div>
  <div class="card">
    <div class="field"><label for="team">Название штаба</label><input type="text" id="team" maxlength="40" placeholder="Например: Штаб №3" value="${esc(S.team)}"></div>
    <div class="field"><label for="members">Состав штаба (имена и группа)</label><textarea id="members" placeholder="Иванов, Петрова, Сидоров, Э-116">${esc(S.members)}</textarea></div>
  </div>
  <p class="credit">Страна, город, партии, кандидаты и избиратели вымышлены. Фотографии городских видов найдены через Google Картинки и используются в учебных целях; источники: ${Object.values(PHOTOS).map(u => `<a href="${u}" target="_blank" rel="noopener">${new URL(u).hostname}</a>`).join(', ')}.</p>`;
V.start.bind = () => {
  $('#team').oninput = e => { if (locked()) return; S.team = e.target.value; save(); renderBar(); renderSteps(); };
  $('#members').oninput = e => { if (locked()) return; S.members = e.target.value; save(); };
};

let vFilter = 'all';
V.city = () => `
  <h2>Город Хлебнице</h2>
  <p>48 тысяч жителей, 40 тысяч избирателей в списках. Пять районов, у каждого свои проблемы. На прошлых выборах пришли 47% избирателей.</p>
  ${DISTRICTS.map(d => `<div class="card district"><div class="ph" style="background-image:${photo(d.photo)}"></div><div>
     <h3>${d.name} <span class="mute small">· ${d.share}% избирателей</span></h3><p class="small">${d.about}</p>
     <p class="small"><b>Волнует:</b> ${d.issues}</p></div></div>`).join('')}
  <h2 style="margin-top:24px">Избиратели</h2>
  <p>Каждый из 16 жителей представляет от 1 400 до 4 200 похожих людей. Нажмите на карточку, чтобы раскрыть подробности.</p>
  <div class="filters">${[['all', 'Все'], ...DISTRICTS.map(d => [d.id, d.name])].map(([id, l]) => `<button class="chip ${vFilter === id ? 'on' : ''}" data-f="${id}">${l}</button>`).join('')}</div>
  <div class="grid g2">${VOTERS.filter(v => vFilter === 'all' || v.d === vFilter).map(v => voterCard(v)).join('')}</div>
  <div class="card" style="margin-top:14px"><h3>Типы политической культуры (Г. Алмонд, С. Верба)</h3>
   ${Object.entries(CULTURE).map(([k, c]) => `<p class="small"><span class="cult ${k}">${c.label}</span> ${c.text}</p>`).join('')}</div>`;
function voterCard(v) {
  const top = Object.entries(v.w).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => TAGS[x[0]]);
  const habit = v.base >= .7 ? 'ходит на выборы всегда' : v.base >= .5 ? 'ходит чаще, чем пропускает' : v.base >= .3 ? 'ходит редко' : 'почти никогда не голосует';
  return `<div class="card voter" data-v="${v.id}"><div class="av">${voterFigure(v)}</div><div>
    <h3 style="margin:0">${v.name}, ${v.age}</h3><div class="small mute">${v.job} · ${byId(DISTRICTS, v.d).name}</div>
    <q>${esc(v.quote)}</q>
    <div class="more small"><p><span class="cult ${v.c}">${CULTURE[v.c].label}</span></p>
     <p><b>Главное:</b> ${top.join(', ')}.</p><p><b>Привычка:</b> ${habit}.</p>
     <p><b>Где узнаёт новости:</b> ${Object.entries(v.reach).filter(x => x[1] >= .5).map(x => byId(CHANNELS, x[0]).label.toLowerCase()).join(', ') || 'почти нигде'}.</p>
     <p><b>Кого слушает:</b> ${Object.entries(v.endorse).filter(x => x[1] >= 1).map(x => byId(ENDORSE, x[0]).label).join(', ') || 'никого'}.</p>
     <p class="mute">Представляет ${fmt(v.n)} избирателей.</p></div></div></div>`;
}
V.city.bind = () => {
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { vFilter = b.dataset.f; render(); });
  document.querySelectorAll('.voter').forEach(el => el.onclick = () => el.classList.toggle('open'));
};

V.party = () => `
  <h2>Партия</h2><p>Выберите партию, от которой идёт ваш кандидат${S.party ? '' : ' (или ту, которую назначил преподаватель)'}. Её идеология задаёт рамки: что кандидату можно обещать, а что выдаст в нём чужака.</p>
  <div class="grid g2">${PARTIES.map(p => `<div class="card party ${S.party === p.id ? 'on' : ''}" style="--pc:${p.color}" data-p="${p.id}">
    ${logo(p.id)}<div class="ideo">${p.ideology}</div><h3>${p.name}</h3><p class="small">${p.core}</p>
    <p class="small"><b>Никогда не поддержит:</b> ${p.never}</p></div>`).join('')}</div>`;
V.party.bind = () => document.querySelectorAll('[data-p]').forEach(el => el.onclick = act(() => { S.party = el.dataset.p; }));

function optRow(cat, list, cls = '') {
  return `<div class="opts">${list.map(o => `<button class="opt ${cls} ${S[cat] === o.id ? 'on' : ''}" data-c="${cat}" data-o="${o.id}">${o.label}</button>`).join('')}</div>`;
}
V.look = () => `
  <h2>Образ кандидата</h2>
  <p>Так кандидат будет выглядеть на плакатах. Избиратели оценивают внешность раньше, чем читают программу: пожилым жителям Луги одно лицо кажется своим, студентам Академии другое.</p>
  <div class="editor"><div class="preview">${poster(myCand())}</div><div>
   <div class="field"><span class="lab">Лицо</span><div class="opts">${LOOK.face.map(f => `<button class="opt face ${S.face === f.id ? 'on' : ''}" data-c="face" data-o="${f.id}">${Z.PHOTO_FILES.cand ? `<img src="${src(`img/cand/${f.id}-shirt.webp`)}" alt="">` : avatar({ g: f.g, age: f.age, outfit: 'shirt', seed: 'cand' + f.id, shirt: '#9cc3e6' })}${f.label}</button>`).join('')}</div></div>
   <div class="field"><span class="lab">Одежда</span>${optRow('outfit', LOOK.outfit)}</div>
   <div class="field"><span class="lab">Деталь в кадре</span>${optRow('detail', LOOK.detail)}</div>
   <div class="field"><span class="lab">Где снимаем плакат</span><div class="opts">${LOOK.bg.map(b => `<button class="opt bgopt ${S.bg === b.id ? 'on' : ''}" data-c="bg" data-o="${b.id}"><div class="ph" style="background-image:${photo(b.id)}"></div><span>${b.label}</span></button>`).join('')}</div></div>
  </div></div>`;
V.look.bind = () => document.querySelectorAll('[data-c]').forEach(b => b.onclick = act(() => { S[b.dataset.c] = b.dataset.o; }));

const NAMES = { m: ['Томаш Рыба', 'Иржи Козел', 'Вит Мареш', 'Ондржей Блажек'], f: ['Ева Добешова', 'Мартина Шимкова', 'Зузана Покорна', 'Алжбета Фукова'] };
V.bio = () => {
  const g = byId(LOOK.face, S.face).g;
  return `<h2>Биография</h2><p>Кем кандидат работал до политики и откуда он родом. Избиратели доверяют «своим»: сталевару в Оцеларне, фермеру в Луги.</p>
  <div class="editor"><div class="preview">${poster(myCand())}</div><div>
   <div class="field"><label for="nm">Имя и фамилия</label><input type="text" id="nm" maxlength="32" placeholder="${NAMES[g][hash(S.team) % 4]}" value="${esc(S.name)}">
     <div class="small mute" style="margin-top:4px">Имена в Земе хлеба звучат по-чешски: ${NAMES[g].join(', ')}.</div></div>
   <div class="field"><span class="lab">Профессия до политики</span>${optRow('prof', LOOK.prof)}</div>
   <div class="field"><span class="lab">Происхождение</span>${optRow('origin', LOOK.origin)}</div>
  </div></div>`;
};
V.bio.bind = () => {
  $('#nm').oninput = e => { if (locked()) return; S.name = e.target.value; save(); renderBar(); renderSteps();
    const n = document.querySelector('.poster .nm'); if (n) n.textContent = S.name || 'Имя кандидата'; };
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = act(() => { S[b.dataset.c] = b.dataset.o; }));
};

V.prog = () => {
  const p = byId(PARTIES, S.party);
  return `<h2>Программа</h2>
  <p>Выберите ровно пять пунктов. Учитывайте, что волнует районы, и помните об идеологии партии «${p ? p.name : '—'}»: ${p ? p.core.toLowerCase() : ''}</p>
  <p class="counter">Выбрано: ${S.points.length} из 5</p>
  ${POINTS.map(pt => { const on = S.points.includes(pt.id); const dis = !on && S.points.length >= 5;
    return `<div class="point ${on ? 'on' : ''} ${dis ? 'dis' : ''}" data-pt="${pt.id}" role="checkbox" aria-checked="${on}"><span class="box">${on ? '✓' : ''}</span><span>${pt.text}</span></div>`; }).join('')}
  <div class="card" style="margin-top:16px"><div class="field"><span class="lab">Лозунг</span>${`<div class="opts">${SLOGANS.map(s => `<button class="opt ${S.slogan === s && !S.custom.trim() ? 'on' : ''}" data-sl="${esc(s)}">${s}</button>`).join('')}</div>`}</div>
   <div class="field"><label for="cs">Или свой лозунг</label><input type="text" id="cs" maxlength="44" placeholder="До 44 знаков" value="${esc(S.custom)}"></div></div>`;
};
V.prog.bind = () => {
  document.querySelectorAll('[data-pt]').forEach(el => el.onclick = act(() => { const id = el.dataset.pt; const i = S.points.indexOf(id);
    if (i >= 0) S.points.splice(i, 1); else if (S.points.length < 5) S.points.push(id); }));
  document.querySelectorAll('[data-sl]').forEach(b => b.onclick = act(() => { S.slogan = b.dataset.sl; S.custom = ''; }));
  $('#cs').oninput = e => { if (locked()) return; S.custom = e.target.value; save(); renderBar(); renderSteps(); };
};

V.camp = () => {
  const left = 10 - spent();
  return `<h2>Кампания</h2>
  <p>У штаба 10 единиц ресурса: деньги, волонтёры, время кандидата. Распределите их по каналам. Каждый канал доходит до своих избирателей: пенсионеры смотрят «Хлебнице-ТВ», студенты читают соцсети, в Луги ждут кандидата лично.</p>
  <div class="card"><p class="counter">Осталось: ${left} из 10</p>
  ${CHANNELS.map(c => `<div class="chan"><div><div>${c.label}</div><div class="dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < S.channels[c.id] ? 'f' : ''}"></i>`).join('')}</div></div>
    <div class="stepper"><button data-ch="${c.id}" data-d="-1" aria-label="меньше">−</button><b>${S.channels[c.id]}</b><button data-ch="${c.id}" data-d="1" aria-label="больше">+</button></div></div>`).join('')}</div>
  <h3>Кто поддержит кандидата</h3><p class="small">Выберите двух союзников. Это субъекты политики: группы интересов и местные авторитеты, за которыми идут их люди.</p>
  <div class="opts">${ENDORSE.map(e => `<button class="opt ${S.endorse.includes(e.id) ? 'on' : ''}" data-en="${e.id}">${e.label}</button>`).join('')}</div>
  <p class="counter" style="margin-top:8px">Выбрано: ${S.endorse.length} из 2</p>`;
};
V.camp.bind = () => {
  document.querySelectorAll('[data-ch]').forEach(b => b.onclick = act(() => { const id = b.dataset.ch, d = +b.dataset.d;
    if (d > 0 && spent() < 10) S.channels[id]++; if (d < 0 && S.channels[id] > 0) S.channels[id]--; }));
  document.querySelectorAll('[data-en]').forEach(b => b.onclick = act(() => { const id = b.dataset.en; const i = S.endorse.indexOf(id);
    if (i >= 0) S.endorse.splice(i, 1); else if (S.endorse.length < 2) S.endorse.push(id); }));
};

// ---------- выборы ----------
function cands() { return PARTIES.map(p => p.id === S.party ? myCand() : Z.botCandidate(p.id)); }
let RES = null;
function result() { if (!RES) RES = Z.simulate(cands()); return RES; }
const meIdx = r => r.cands.findIndex(c => c.me);

V.vote = () => {
  if (!S.voted) {
    const ready = firstBad() >= STEPS.findIndex(s => s.id === 'vote');
    const cred = Z.credibility(myCand());
    return `<div class="hero" style="background-image:${photo('polling')};min-height:200px"><div class="in"><h1>День выборов</h1><p>Участки открыты с 8:00 до 22:00. Голосование проводится один раз.</p></div></div>
    <div class="grid g2"><div style="max-width:300px;margin:0 auto;width:100%">${poster(myCand())}</div><div class="card">
      <h3>Ваш кандидат</h3><p>${esc(S.name || '—')}, ${S.prof ? lc(byId(LOOK.prof, S.prof).label) : '—'}, ${S.origin ? lc(byId(LOOK.origin, S.origin).label) : '—'}.</p>
      <p><b>Программа:</b></p><ol class="small">${S.points.map(id => `<li>${byId(POINTS, id).text}</li>`).join('')}</ol>
      <p class="small"><b>Союзники:</b> ${S.endorse.map(e => byId(ENDORSE, e).label).join(', ') || '—'}</p>
      <p class="small mute">Соперники: ${PARTIES.filter(p => p.id !== S.party).map(p => `${Z.BOTS[p.id].name} (${p.short})`).join(', ')}.</p>
      ${ready ? '' : '<div class="warn small">Не все этапы заполнены. Вернитесь к отмеченным этапам.</div>'}
      ${ready && cred.issues.some(i => i.sev === 2) ? '<p class="small mute">Перед голосованием проверьте программу ещё раз: последнее слово за штабом.</p>' : ''}
      <button class="btn red" id="go" ${ready ? '' : 'disabled'} style="width:100%;margin-top:6px">Провести выборы</button></div></div>`;
  }
  const r = result(), mi = meIdx(r), me = r.cands[mi], place = r.order.indexOf(mi) + 1;
  const top = r.order[0], second = r.order[1];
  let verdict;
  if (place === 1 && me.pct > 50) verdict = `<div class="good"><b>${esc(me.name)} побеждает в первом туре.</b></div>`;
  else if (place <= 2) verdict = `<div class="good"><b>${esc(me.name)} выходит во второй тур</b> (${place}-е место). Никто не набрал больше 50%, через две недели сойдутся ${esc(r.cands[top].name)} и ${esc(r.cands[second].name)}.</div>`;
  else verdict = `<div class="warn"><b>${place}-е место.</b> Во второй тур выходят ${esc(r.cands[top].name)} (${byId(PARTIES, r.cands[top].party).short}) и ${esc(r.cands[second].name)} (${byId(PARTIES, r.cands[second].party).short}).</div>`;
  return `<h2>Итоги выборов старосты Хлебнице</h2>${verdict}
   <div class="kpi"><div><b>${me.pct.toFixed(1)}%</b><span>за вашего кандидата</span></div><div><b>${r.turnout.toFixed(1)}%</b><span>явка</span></div><div><b>${fmt(r.spoiled)}</b><span>испорченных бюллетеней</span></div></div>
   <div class="card">${r.order.map(i => { const c = r.cands[i], p = byId(PARTIES, c.party);
     return `<div class="res-row ${c.me ? 'me' : ''}"><div class="av">${c.me ? candFigure(c) : logo(c.party, 44)}</div><div><b>${esc(c.name)}</b> <span class="small mute">${p.name}</span>
     <div class="bar-o"><div class="bar-i" style="width:${c.pct}%;background:${p.color}"></div></div></div><div class="pct">${c.pct.toFixed(1)}%</div></div>`; }).join('')}
   <p class="small mute">Пришли ${fmt(r.voted)} из ${fmt(r.total)} избирателей. Проценты считаются от действительных бюллетеней.</p></div>
   <div class="card"><h3>По районам</h3><div class="scroll-x"><table class="dt"><tr><th>Район</th><th>Явка</th><th>За вас</th><th>Лидер</th></tr>
   ${DISTRICTS.map(d => { const bd = r.byD[d.id]; const valid = bd.voted - bd.spoiled; const lead = r.cands.reduce((a, c) => (c.byD[d.id] || 0) > (a.byD[d.id] || 0) ? c : a);
     return `<tr><td>${d.name}</td><td class="n">${(bd.voted / bd.total * 100).toFixed(0)}%</td><td class="n">${((me.byD[d.id] || 0) / valid * 100).toFixed(1)}%</td><td>${esc(lead.name)} (${byId(PARTIES, lead.party).short})</td></tr>`; }).join('')}</table></div></div>
   <button class="btn" id="toReview" style="width:100%">Перейти к разбору</button>`;
};
V.vote.bind = () => {
  const go = $('#go');
  if (go) go.onclick = () => {
    if (firstBad() < STEPS.findIndex(s => s.id === 'vote')) return;
    if (!confirm('Провести выборы? После подсчёта изменить кандидата будет нельзя.')) return;
    S.voted = true; save(); RES = null; countAnim();
  };
  const tr = $('#toReview'); if (tr) tr.onclick = () => go2(STEPS.length - 1);
};
function countAnim() {
  const app = $('#app'); let n = 0;
  app.innerHTML = `<section class="screen"><div class="hero" style="background-image:${photo('counting')};min-height:220px"><div class="in"><h1>Подсчёт голосов</h1><p>Участковые комиссии вскрывают урны.</p></div></div>
    <div class="count-anim"><div class="big" id="cnt">0</div><div class="mute">бюллетеней подсчитано</div></div></section>`;
  const total = Math.round(result().voted);
  const t = setInterval(() => { n = Math.min(total, n + Math.ceil(total / 40)); const el = $('#cnt'); if (el) el.textContent = fmt(n);
    if (n >= total) { clearInterval(t); setTimeout(() => { render(); window.scrollTo(0, 0); }, 500); } }, 50);
}

// ---------- разбор ----------
const fem = v => v.g === 'f';
const pastv = (v, m, f) => fem(v) ? f : m;
let tab = 'voters';
function factorText(f) {
  if (f.type === 'point') return `пункт «${f.label}»`;
  if (f.type === 'endorse') return `поддержка: ${f.label}`;
  const names = { face: 'внешность', outfit: 'одежда', bg: 'фон плаката', detail: 'деталь в кадре', prof: 'профессия', origin: 'происхождение' };
  return `${names[f.type]}: ${lc(f.label)}`;
}
function explain(r, x, mi) {
  const v = x.v, me = r.cands[mi], um = x.us[mi];
  const topIssues = Object.entries(v.w).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => TAGS[e[0]]).join(' и ');
  const mine = x.share[mi] * x.p * v.n;
  const head = `<b>${v.name}</b>, ${v.age}, ${v.job.toLowerCase()} <span class="cult ${v.c}">${CULTURE[v.c].label}</span>`;
  const nums = `<div class="small mute">Таких избирателей ${fmt(v.n)}: пришли ${fmt(v.n * x.p)} (${(x.p * 100).toFixed(0)}%), за вашего кандидата ${fmt(mine)}.</div>`;
  let cls, text;
  if (x.p < .45) {
    cls = 'v-abs';
    let why;
    if (x.sat < v.thr - 1) why = `ни один кандидат толком не говорил о том, что ${pastv(v, 'его', 'её')} волнует: ${topIssues}. Это абсентеизм из безразличия и недоверия: «всё равно ничего не изменится».`;
    else if (v.c === 'par') why = `в ${pastv(v, 'его', 'её')} окружении на выборы ходят, когда зовут свои: ${Object.entries(v.endorse).filter(e => e[1] >= 1.5).map(e => byId(ENDORSE, e[0]).label.toLowerCase()).join(', ') || 'соседи'}. Патриархальная культура: политика ратуши кажется далёкой.`;
    else why = `голосовать ${pastv(v, 'он не привык', 'она не привыкла')}, а кампания до ${pastv(v, 'него', 'неё')} почти не дошла.`;
    text = `${pastv(v, 'Не пошёл', 'Не пошла')} на выборы: ${why}`;
  } else if (x.pr > .3) {
    cls = 'v-pro';
    const to = x.protestTo >= 0 ? r.cands[x.protestTo] : null;
    text = to ? `${pastv(v, 'Проголосовал', 'Проголосовала')} назло, чтобы «показать им всем». Голос получил кандидат партии «${byId(PARTIES, to.party).name}» ${esc(to.name)}. Это протестное голосование: голос не за программу, а против всех остальных.`
              : `${pastv(v, 'Пришёл', 'Пришла')} и ${pastv(v, 'испортил', 'испортила')} бюллетень, написав «все одинаковые». Протестное голосование без кандидата.`;
  } else if (x.best === mi) {
    cls = 'v-me';
    const pos = um.fs.filter(f => f.val > 0).sort((a, b) => b.val - a.val).slice(0, 2).map(factorText);
    text = `${pastv(v, 'Проголосовал', 'Проголосовала')} за вашего кандидата. Сработали: ${pos.join('; ') || 'симпатия к партии'}${um.aff > .5 ? `; давняя симпатия к партии «${byId(PARTIES, me.party).name}»` : ''}.`;
  } else {
    cls = 'v-other';
    const w = r.cands[x.best], uw = x.us[x.best];
    const pos = uw.fs.filter(f => f.val > 0).sort((a, b) => b.val - a.val).slice(0, 2).map(factorText);
    const neg = um.fs.filter(f => f.val < 0).sort((a, b) => a.val - b.val).slice(0, 2).map(factorText);
    text = `${pastv(v, 'Выбрал', 'Выбрала')} кандидата партии «${byId(PARTIES, w.party).name}» ${esc(w.name)}. Сработали: ${pos.join('; ') || 'симпатия к партии'}.`;
    if (neg.length) text += ` У вашего кандидата ${pastv(v, 'его', 'её')} оттолкнули: ${neg.join('; ')}.`;
    else if (um.aware < .6) text += ` О вашем кандидате ${pastv(v, 'он почти ничего не слышал', 'она почти ничего не слышала')}: каналы кампании до ${pastv(v, 'него', 'неё')} не дошли.`;
    else text += ` Ваш кандидат не предложил ничего о главном для ${pastv(v, 'него', 'неё')}: ${topIssues}.`;
    if (um.pen > .3) text += ' Заметил' + (fem(v) ? 'а' : '') + ' противоречия между программой и партией.';
  }
  return { cls, html: `<div class="card"><div class="voter" style="cursor:default"><div class="av">${voterFigure(v)}</div><div>${head}<div class="verdict ${cls}" style="margin-top:8px">${text}</div>${nums}</div></div></div>` };
}
V.review = () => {
  if (!S.voted) return `<div class="card">Разбор откроется после выборов.</div>`;
  const r = result(), mi = meIdx(r);
  const items = r.voters.map(x => ({ x, ...explain(r, x, mi) }));
  const cred = Z.credibility(myCand());
  const abs = r.total - r.voted;
  const tabs = [['voters', 'Избиратели'], ['abs', 'Абсентеизм'], ['pro', 'Протест'], ['cred', 'Идеология'], ['terms', 'Понятия']];
  let body = '';
  if (tab === 'voters') body = `<p>Как проголосовал каждый из 16 жителей. Зелёная полоса: за вас, серая: за соперника, жёлтая: не пришёл, красная: протест.</p>` + items.map(i => i.html).join('');
  if (tab === 'abs') body = `<div class="card"><h3>Не пришли ${fmt(abs)} человек (${(abs / r.total * 100).toFixed(0)}%)</h3>
     <p><b>Абсентеизм</b> — уклонение избирателей от участия в голосовании. Его причины: безразличие к политике, недоверие к кандидатам и выборам, уверенность, что голос ничего не решает, бытовые обстоятельства.</p>
     <p class="small">Обсудите: кого из этих жителей можно было привести на участок и чем? Какой канал или союзник до них доходит?</p></div>` +
     items.filter(i => i.cls === 'v-abs').map(i => i.html).join('') + (items.some(i => i.cls === 'v-abs') ? '' : '<p>Среди 16 жителей нет тех, кто в основном остался дома.</p>');
  if (tab === 'pro') {
    const pr = r.voters.reduce((s, x) => s + x.v.n * x.p * x.pr, 0);
    body = `<div class="card"><h3>Протестных голосов около ${fmt(pr)}</h3>
     <p><b>Протестное голосование</b> — голосование не «за» программу, а «против» власти или всех кандидатов сразу: за радикального кандидата, у которого мало шансов, или порча бюллетеня. Протестный избиратель обычно разочарован и не видит кандидата, который говорит о его проблемах.</p></div>` +
     items.filter(i => i.cls === 'v-pro').map(i => i.html).join('') + (items.some(i => i.cls === 'v-pro') ? '' : '<p>Ни у одного из 16 жителей протест не стал основным выбором, но небольшая доля протестных голосов есть почти везде.</p>');
  }
  if (tab === 'cred') {
    const p = byId(PARTIES, S.party);
    body = `<div class="card"><h3>Кандидат и идеология партии «${p.name}»</h3><p class="small">${p.ideology}: ${p.core}</p>
     ${cred.issues.length ? `<div class="warn"><b>Противоречия, которые заметили избиратели:</b><ul>${cred.issues.map(i => `<li>${esc(i.text)}${i.sev === 2 ? ' — прямо противоречит идеологии' : ' — плохо сочетается с идеологией'}</li>`).join('')}</ul></div>
       <p class="small">Сильнее всего противоречия замечают избиратели с активистской культурой: они читают программы. Избиратели с патриархальной культурой обращают на них меньше внимания.</p>` : '<div class="good">Программа и образ не противоречат идеологии партии.</div>'}
     <p><b>Политическая идеология</b> — система взглядов на то, как должны быть устроены общество и власть; она выражает интересы определённых групп и задаёт программу действий партии.</p>
     <table class="dt"><tr><th>Идеология</th><th>Главная ценность</th></tr>${PARTIES.map(x => `<tr><td>${x.ideology}</td><td>${x.core.split('.')[0]}</td></tr>`).join('')}</table></div>`;
  }
  if (tab === 'terms') body = `<div class="card"><dl class="terms">
    <dt>Политическое поведение</dt><dd>Действия и реакции человека в отношении власти и политики: голосование, неучастие, протест, поддержка лидера.</dd>
    <dt>Политическое участие</dt><dd>Действия граждан, которыми они пытаются повлиять на власть. Конвенциональное участие разрешено законом и принято в обществе (выборы, членство в партии, обращения, санкционированные митинги). Неконвенциональное выходит за эти рамки (несанкционированные протесты, бойкоты, захваты зданий).</dd>
    <dt>Автономное и мобилизованное участие</dt><dd>Автономное: человек участвует по собственному решению. Мобилизованное: его привели на участок работодатель, авторитет или организация.</dd>
    <dt>Абсентеизм</dt><dd>Уклонение избирателей от участия в выборах.</dd>
    <dt>Протестное голосование</dt><dd>Голосование против власти или всех кандидатов: за радикального кандидата или порча бюллетеня.</dd>
    <dt>Политическая культура</dt><dd>Устойчивые представления, ценности и образцы поведения людей в отношении политики. Г. Алмонд и С. Верба в книге «Гражданская культура» (The Civic Culture, 1963) выделили три типа: патриархальный, подданнический и активистский (культуру участия). В реальном обществе они смешаны.</dd>
    <dt>Субъекты политики</dt><dd>Те, кто действует в политике: граждане, группы интересов (профсоюзы, ассоциации фермеров, торговые палаты), партии, общественные движения, церковь, СМИ, государство.</dd>
    <dt>Политическая идеология</dt><dd>Система взглядов, которая объясняет, каким должно быть общество, и задаёт программу действий. Основные течения: либерализм, консерватизм, социал-демократия, коммунизм, национализм, экологизм.</dd>
  </dl></div>
  <div class="card"><h3>Вопросы для обсуждения</h3><ol class="small">
    <li>Какие группы избирателей решили исход выборов? Почему?</li>
    <li>Кто из жителей голосовал «по образу», а кто «по программе»? Как это связано с типом политической культуры?</li>
    <li>Где ваш штаб пожертвовал идеологией ради голосов? Стоило ли?</li>
    <li>Чьё участие было автономным, а чьё мобилизованным?</li>
    <li>Что нужно сделать городу, чтобы на выборы пришли Ян Голуб и Даниэл Фиала?</li></ol></div>`;
  return `<h2>Разбор выборов</h2>
   <div class="tabs">${tabs.map(([id, l]) => `<button class="chip ${tab === id ? 'on' : ''}" data-tab="${id}">${l}</button>`).join('')}</div>${body}
   <div class="card small"><b>Штаб:</b> ${esc(S.team)}${S.members ? ` · ${esc(S.members)}` : ''}<br><b>Кандидат:</b> ${esc(S.name)} (${byId(PARTIES, S.party).name}), ${r.cands[mi].pct.toFixed(1)}%, ${r.order.indexOf(mi) + 1}-е место
     <div style="margin-top:10px"><button class="btn ghost" id="reset">Начать новую кампанию</button></div></div>`;
};
V.review.bind = () => {
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  const rs = $('#reset'); if (rs) rs.onclick = () => { if (confirm('Удалить кандидата и начать заново?')) { S = fresh(); RES = null; save(); render(); window.scrollTo(0, 0); } };
};

// ---------- каркас ----------
function go2(i) { S.step = i; save(); render(); window.scrollTo(0, 0); }
function renderSteps() {
  const fb = firstBad();
  $('#steps').innerHTML = STEPS.map((s, i) => `<button class="${i === S.step ? 'on' : ''} ${i < S.step && stepOk(i) ? 'done' : ''}" data-s="${i}" ${i > fb && !S.voted ? 'disabled' : ''}>${i + 1}. ${s.label}</button>`).join('');
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go2(+b.dataset.s));
  const on = document.querySelector('.steps .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}
const HINT = { start: 'Введите название штаба', party: 'Выберите партию', bio: 'Имя, профессия и происхождение', prog: 'Нужно 5 пунктов и лозунг', camp: 'Распределите 10 единиц и выберите 2 союзников' };
function renderBar() {
  const id = STEPS[S.step].id, ok = stepOk(S.step);
  let info = locked() && S.step < 7 ? 'Выборы прошли, кандидата изменить нельзя' : ok ? '' : (HINT[id] || '');
  if (id === 'camp' && !ok) info = `Ресурс: ${spent()}/10 · союзники: ${S.endorse.length}/2`;
  if (id === 'prog' && !ok) info = `Пунктов: ${S.points.length}/5${S.slogan || S.custom.trim() ? '' : ' · нужен лозунг'}`;
  const nextLabel = S.step === 6 ? 'К выборам' : id === 'vote' && S.voted ? 'Разбор' : 'Далее';
  $('#bar').innerHTML = `${S.step > 0 ? '<button class="btn ghost" id="back">Назад</button>' : ''}<div class="info">${info}</div>
    ${S.step < STEPS.length - 1 && (id !== 'vote' || S.voted) ? `<button class="btn" id="next" ${ok ? '' : 'disabled'}>${nextLabel}</button>` : ''}`;
  const b = $('#back'); if (b) b.onclick = () => go2(S.step - 1);
  const n = $('#next'); if (n) n.onclick = () => { if (stepOk(S.step)) go2(S.step + 1); };
}
function render() {
  const id = STEPS[S.step].id;
  $('#app').innerHTML = `<section class="screen">${V[id]()}</section>`;
  if (V[id].bind) V[id].bind();
  if (locked() && S.step < 7) document.querySelectorAll('#app button.opt,#app .point,#app .party,#app .stepper button,#app input,#app textarea').forEach(el => { el.style.pointerEvents = 'none'; if ('disabled' in el) el.disabled = true; });
  renderSteps(); renderBar();
}
if (S.step > firstBad() && !S.voted) S.step = firstBad();
render();
})();
