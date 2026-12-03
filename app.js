(function () {
const Z = window.ZC;
const { PHOTOS, DISTRICTS, PARTIES, TAGS, POINTS, SLOGANS, LOOK, CHANNELS, ENDORSE, CULTURE, VOTERS, byId } = Z;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const KEY = 'zc-volby-v2';

const STEPS = [
  { id: 'start', label: 'Штаб' }, { id: 'city', label: 'Город' }, { id: 'party', label: 'Партия' },
  { id: 'look', label: 'Образ' }, { id: 'bio', label: 'Биография' }, { id: 'prog', label: 'Программа' },
  { id: 'camp', label: 'Кампания' }, { id: 'reg', label: 'Регистрация' }, { id: 'board', label: 'Табло' }, { id: 'review', label: 'Разбор' }
];

const fresh = () => ({ step: 0, room: '', team: '', members: '', party: null, name: '', face: 'm2', outfit: 'shirt', bg: 'center', detail: 'none',
  prof: null, origin: null, points: [], slogan: '', custom: '', channels: Object.fromEntries(CHANNELS.map(c => [c.id, 0])), endorse: [], submitted: false });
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


// наклейки-детали поверх фото
const ST = 'stroke="#111" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const STICK = {
  helmet: `<svg viewBox="0 0 120 80"><g ${ST}><path d="M14 58Q14 14 60 12Q106 14 106 58Z" fill="#ffcc1a"/><path d="M50 13Q60 8 70 13L72 56H48Z" fill="#ffd84d"/><path d="M4 58H116Q118 68 108 68H12Q2 68 4 58Z" fill="#e0a800"/></g><path d="M24 50Q26 26 46 20" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  child: `<svg viewBox="0 0 80 150"><g ${ST}><path d="M18 150V96Q18 82 40 82Q62 82 62 96V150Z" fill="#ff7a59"/><path d="M18 100L4 66M62 100L76 66" stroke-width="9" stroke="#111"/><path d="M18 100L4 66M62 100L76 66" stroke-width="5" stroke="#f3c7a4"/><circle cx="40" cy="58" r="22" fill="#f3c7a4"/><path d="M18 54Q20 30 40 32Q62 30 62 54Q54 40 40 42Q26 40 18 54Z" fill="#c98a3c"/></g><circle cx="33" cy="58" r="2.6" fill="#111"/><circle cx="47" cy="58" r="2.6" fill="#111"/><path d="M33 67Q40 73 47 67" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M28 118H52" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  bike: `<svg viewBox="0 0 160 100"><g ${ST} fill="none"><circle cx="34" cy="66" r="26" stroke-width="6" stroke="#111"/><circle cx="126" cy="66" r="26" stroke-width="6" stroke="#111"/><circle cx="34" cy="66" r="26" stroke="#9aa4ad" stroke-width="2"/><circle cx="126" cy="66" r="26" stroke="#9aa4ad" stroke-width="2"/></g><g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M34 66L64 30H112L126 66M64 30L80 66H34M112 30L80 66M60 22H74M108 30L104 14H120" stroke="#111" stroke-width="9"/><path d="M34 66L64 30H112L126 66M64 30L80 66H34M112 30L80 66M60 22H74M108 30L104 14H120" stroke="#1fa35a" stroke-width="5"/></g><circle cx="80" cy="66" r="5" fill="#111"/></svg>`,
  book: `<svg viewBox="0 0 90 110"><g ${ST}><rect x="10" y="8" width="70" height="94" rx="4" fill="#8a2f1f" transform="rotate(-8 45 55)"/><rect x="20" y="8" width="60" height="94" rx="3" fill="#b5432c" transform="rotate(-8 45 55)"/><rect x="28" y="30" width="44" height="12" fill="#ffcc1a" transform="rotate(-8 45 55)"/></g><path d="M30 62H66M30 72H58" stroke="#fff9" stroke-width="3" transform="rotate(-8 45 55)" stroke-linecap="round"/></svg>`,
  dog: `<svg viewBox="0 0 130 120"><g ${ST}><path d="M30 118Q22 70 52 60Q84 54 92 82Q98 104 94 118Z" fill="#c07a3e"/><path d="M92 92Q120 90 118 62" fill="none" stroke-width="9" stroke="#111"/><path d="M92 92Q120 90 118 62" fill="none" stroke-width="5" stroke="#c07a3e"/><path d="M14 46Q10 16 40 14Q66 14 66 42Q66 64 42 66Q16 66 14 46Z" fill="#d48d4e"/><path d="M14 30Q0 34 4 58Q12 62 18 50Z" fill="#7a4a24"/><path d="M58 22Q72 20 70 46Q62 48 58 40Z" fill="#7a4a24"/><ellipse cx="38" cy="52" rx="11" ry="8" fill="#f2d2a8"/><path d="M40 118V96M64 118V100" fill="none"/></g><circle cx="28" cy="38" r="3.2" fill="#111"/><circle cx="48" cy="38" r="3.2" fill="#111"/><ellipse cx="38" cy="48" rx="5" ry="3.6" fill="#111"/><path d="M38 52Q38 58 32 58M38 52Q38 58 44 58" stroke="#111" stroke-width="2" fill="none"/><path d="M30 70H58" stroke="#e3261b" stroke-width="5" stroke-linecap="round"/></svg>`
};
const STICK_POS = { helmet: 'left:3%;width:34%', child: 'left:2%;width:26%', bike: 'right:2%;width:52%', book: 'right:5%;width:26%', dog: 'right:2%;width:38%' };
function sticker(id) { return STICK[id] ? `<div class="stk" style="${STICK_POS[id]}">${STICK[id]}</div>` : ''; }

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
  const det = Z.PHOTO_FILES.cand && c.detail ? sticker(c.detail) : '';
  return `<div class="poster" style="--pc:${p.color};background-image:${photo(c.bg)}">
    <div class="shade"></div>
    ${c.slogan ? `<div class="slog">${esc(c.slogan)}</div>` : ''}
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
    case 'start': return S.team.trim().length > 1 && normRoom(S.room).length > 1;
    case 'party': return !!S.party;
    case 'bio': return S.name.trim().length > 2 && S.prof && S.origin;
    case 'prog': return S.points.length === 5 && (S.slogan || S.custom.trim());
    case 'camp': return spent() === 10 && S.endorse.length === 2;
    case 'reg': return !!S.submitted;
    case 'board': { const b = BOARDS[normRoom(S.room)]; return !!(b && b.closed && S.submitted); }
    default: return true;
  }
}
const firstBad = () => { for (let i = 0; i < STEPS.length; i++) if (!stepOk(i)) return i; return STEPS.length - 1; };
const locked = () => !!S.submitted;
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
    <p>Штабы вашей группы соревнуются друг с другом: все зарегистрированные кандидаты встретятся в одном бюллетене и будут отбирать голоса у соперников. Если два штаба выберут одну партию, её сторонники разделят голоса между ними. Итоги появятся на общем табло, когда преподаватель закроет выборы. Там же видны результаты других групп.</p>
    <p class="mute small">После итогов откроется разбор: кто за вас проголосовал, кто не пришёл и кто проголосовал назло.</p>
  </div>
  <div class="card">
    <div class="field"><label for="room">Учебная группа</label><input type="text" id="room" maxlength="20" placeholder="Например: Э-116" value="${esc(S.room)}" autocapitalize="characters"><div class="small mute" style="margin-top:4px">Все штабы одной группы пишут её одинаково: они попадут в один бюллетень.</div></div>
    <div class="field"><label for="team">Название штаба</label><input type="text" id="team" maxlength="40" placeholder="Например: Штаб №3" value="${esc(S.team)}"></div>
    <div class="field"><label for="members">Состав штаба (имена и группа)</label><textarea id="members" placeholder="Иванов, Петрова, Сидоров">${esc(S.members)}</textarea></div>
  </div>
  <p class="credit">Страна, город, партии, кандидаты и избиратели вымышлены. Фотографии городских видов найдены через Google Картинки и используются в учебных целях; источники: ${Object.values(PHOTOS).map(u => `<a href="${u}" target="_blank" rel="noopener">${new URL(u).hostname}</a>`).join(', ')}.</p>`;
V.start.bind = () => {
  $('#team').oninput = e => { if (locked()) return; S.team = e.target.value; save(); renderBar(); renderSteps(); };
  $('#room').oninput = e => { if (locked()) return; S.room = e.target.value; save(); renderBar(); renderSteps(); };
  $('#room').onchange = () => loadBoard(S.room);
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
  <h2>Партия</h2><p>Выберите партию, от которой идёт ваш кандидат. Её идеология задаёт рамки: что кандидату можно обещать, а что выдаст в нём чужака. Если два штаба выдвинут кандидатов от одной партии, её сторонники разделят голоса между ними, как бывает при расколе партии.</p>
  <div class="grid g2">${PARTIES.map(p => { const tk = takenBy()[p.id]; return `<div class="card party ${S.party === p.id ? 'on' : ''}" style="--pc:${p.color}" data-p="${p.id}">
    ${logo(p.id)}<div class="ideo">${p.ideology}</div><h3>${p.name}</h3>${tk ? `<div class="takenby">Уже выбрали: ${tk.map(esc).join(', ')}. Голоса разделятся</div>` : ''}<p class="small">${p.core}</p>
    <p class="small"><b>Никогда не поддержит:</b> ${p.never}</p></div>`; }).join('')}</div>`;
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

const NAMES = { m: ['Петар Новак', 'Адам Лукач', 'Матей Попа', 'Олег Ковальчук'], f: ['Ева Тот', 'Марта Зелинская', 'Зузана Петреску', 'Ольга Шандор'] };
V.bio = () => {
  const g = byId(LOOK.face, S.face).g;
  return `<h2>Биография</h2><p>Кем кандидат работал до политики и откуда он родом. Избиратели доверяют «своим»: сталевару в заводском районе, фермеру в Луги.</p>
  <div class="editor"><div class="preview">${poster(myCand())}</div><div>
   <div class="field"><label for="nm">Имя и фамилия</label><input type="text" id="nm" maxlength="32" placeholder="${NAMES[g][hash(S.team) % 4]}" value="${esc(S.name)}">
     <div class="small mute" style="margin-top:4px">Например: ${NAMES[g].join(', ')}.</div></div>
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

// ---------- избирком (общая таблица) ----------
const API = Z.API_URL;
let BOARD = null;          // { room, closed, teams:[...] }
let BOARD_ERR = '';
let ROOMS = [];
let VIEW_ROOM = null;      // группа, которую смотрим на табло
const normRoom = r => String(r || '').trim().toUpperCase().replace(/\s+/g, '');
async function api(params) {
  if (!API) throw new Error('Табло ещё не подключено');
  const r = await fetch(API + '?' + new URLSearchParams(params).toString(), { redirect: 'follow' });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Ошибка избиркома'); return j;
}
const BOARDS = {};
async function loadBoard(room) {
  room = normRoom(room); if (!room) return null;
  try { const j = await api({ action: 'list', room }); BOARDS[room] = j; BOARD_ERR = ''; return j; }
  catch (e) { BOARD_ERR = e.message; return BOARDS[room] || null; }
}
async function loadRooms() { try { ROOMS = (await api({ action: 'rooms' })).rooms; } catch (e) {} }

// проверка данных, пришедших из таблицы
function clean(raw, team) {
  const c = raw || {}; const one = (list, v, d) => list.some(x => x.id === v) ? v : d;
  const party = PARTIES.some(p => p.id === c.party) ? c.party : null; if (!party) return null;
  const points = (Array.isArray(c.points) ? c.points : []).filter(id => POINTS.some(p => p.id === id)).slice(0, 5);
  const channels = {}; let sum = 0;
  CHANNELS.forEach(ch => { const n = Math.max(0, Math.min(10, parseInt((c.channels || {})[ch.id]) || 0)); channels[ch.id] = n; sum += n; });
  if (sum > 10) CHANNELS.forEach(ch => channels[ch.id] = 0);
  const endorse = (Array.isArray(c.endorse) ? c.endorse : []).filter(id => ENDORSE.some(e => e.id === id)).slice(0, 2);
  return { party, name: String(c.name || 'Без имени').slice(0, 32), slogan: String(c.slogan || '').slice(0, 44), team: String(team || ''),
    face: one(LOOK.face, c.face, 'm2'), outfit: one(LOOK.outfit, c.outfit, 'shirt'), bg: one(LOOK.bg, c.bg, 'center'),
    detail: one(LOOK.detail, c.detail, 'none'), prof: one(LOOK.prof, c.prof, 'lawyer'), origin: one(LOOK.origin, c.origin, 'center'),
    points, channels, endorse };
}
// общий бюллетень: кандидаты штабов + боты на свободные партии (порядок фиксирован, итог у всех одинаковый)
function ballot(board, meTeam) {
  const byParty = {};
  (board ? board.teams : []).forEach(t => { const c = clean(t.cand, t.team); if (c) (byParty[c.party] = byParty[c.party] || []).push(c); });
  const out = [];
  PARTIES.forEach(p => {
    const list = (byParty[p.id] || []).sort((x, y) => x.team.localeCompare(y.team));
    if (!list.length) out.push(Z.botCandidate(p.id));
    list.forEach(c => out.push({ ...c, split: list.length, me: !!meTeam && c.team.toLowerCase() === meTeam.trim().toLowerCase() }));
  });
  return out;
}
const RESC = {};
function resultFor(room, meTeam) {
  const b = BOARDS[normRoom(room)]; if (!b) return null;
  const key = normRoom(room) + '|' + meTeam + '|' + JSON.stringify(b.teams);
  if (!RESC[key]) RESC[key] = Z.simulate(ballot(b, meTeam));
  return RESC[key];
}
function result() { return resultFor(S.room, S.team); }
const meIdx = r => r.cands.findIndex(c => c.me);
const takenBy = () => { const b = BOARDS[normRoom(S.room)]; const m = {};
  (b ? b.teams : []).forEach(t => { if (t.team.trim().toLowerCase() !== S.team.trim().toLowerCase()) (m[t.party] = m[t.party] || []).push(t.team); }); return m; };

// ---------- регистрация ----------
let SENDING = false, SEND_ERR = '';
V.reg = () => {
  const ready = firstBad() >= STEPS.findIndex(s => s.id === 'reg');
  const t = takenBy();
  const clash = S.party && t[S.party] ? t[S.party].join('», «') : '';
  return `<h2>Регистрация в избиркоме</h2>
  <p>Штаб подаёт документы кандидата в избирательную комиссию группы ${esc(normRoom(S.room))}. После регистрации кандидата изменить нельзя. Все зарегистрированные кандидаты группы встретятся в одном бюллетене, свободные партии займут кандидаты без штаба.</p>
  <div class="grid g2"><div style="max-width:300px;margin:0 auto;width:100%">${poster(myCand())}</div><div class="card">
    <h3>${esc(S.name || '—')}</h3><p class="small">${S.prof ? byId(LOOK.prof, S.prof).label : '—'}, ${S.origin ? lc(byId(LOOK.origin, S.origin).label) : '—'}. Партия «${S.party ? byId(PARTIES, S.party).name : '—'}».</p>
    <p><b>Программа:</b></p><ol class="small">${S.points.map(id => `<li>${byId(POINTS, id).text}</li>`).join('')}</ol>
    <p class="small"><b>Союзники:</b> ${S.endorse.map(e => byId(ENDORSE, e).label).join(', ') || '—'}</p>
    ${S.submitted ? `<div class="good"><b>Кандидат зарегистрирован.</b> Переходите к табло.</div>` :
      `${ready ? '' : '<div class="warn small">Не все этапы заполнены.</div>'}
       ${clash ? `<div class="warn small">От этой партии уже идёт кандидат штаба «${esc(clash)}». Сторонники партии разделят голоса между вами.</div>` : ''}
       ${SEND_ERR ? `<div class="warn small">${esc(SEND_ERR)}</div>` : ''}
       <button class="btn red" id="send" ${ready && !SENDING ? '' : 'disabled'} style="width:100%">${SENDING ? 'Отправляем…' : 'Зарегистрировать кандидата'}</button>`}
  </div></div>`;
};
V.reg.bind = () => {
  const b = $('#send'); if (!b) return;
  b.onclick = async () => {
    if (!window.confirm('Зарегистрировать кандидата? После этого изменить его будет нельзя.')) return;
    SENDING = true; SEND_ERR = ''; render();
    try {
      const j = await api({ action: 'submit', room: normRoom(S.room), team: S.team.trim(), members: S.members, data: JSON.stringify(myCand()) });
      BOARDS[j.room] = j; S.submitted = true; save(); SENDING = false; go2(STEPS.findIndex(s => s.id === 'board'));
    } catch (e) { SENDING = false; SEND_ERR = e.message; render(); }
  };
};

// ---------- табло ----------
let ANIM_DONE = {};
function resultsHTML(room, meTeam) {
  const r = resultFor(room, meTeam); if (!r) return '';
  const mi = meIdx(r), top = r.order[0], second = r.order[1];
  const tag = c => c.bot ? '<span class="small mute">без штаба</span>' : `<span class="small">штаб «${esc(c.team)}»</span>`;
  let verdict;
  const w = r.cands[top];
  if (w.pct > 50) verdict = `<div class="good"><b>${esc(w.name)} побеждает в первом туре</b> (${byId(PARTIES, w.party).name}${w.bot ? '' : `, штаб «${esc(w.team)}»`}).</div>`;
  else verdict = `<div class="good"><b>Второй тур:</b> ${esc(w.name)} (${byId(PARTIES, w.party).short}) и ${esc(r.cands[second].name)} (${byId(PARTIES, r.cands[second].party).short}). Никто не набрал больше 50%.</div>`;
  const teamsRank = r.order.filter(i => !r.cands[i].bot);
  const splits = PARTIES.filter(p => r.cands.filter(c => c.party === p.id).length > 1);
  const splitNote = splits.length ? `<div class="warn small"><b>Раскол:</b> ${splits.map(p => `от партии «${p.name}» шли ${r.cands.filter(c => c.party === p.id).map(c => esc(c.name)).join(' и ')}`).join('; ')}. Сторонники партии разделили голоса.</div>` : '';
  return `${verdict}${splitNote}
   <div class="kpi"><div><b>${mi >= 0 ? r.cands[mi].pct.toFixed(1) + '%' : teamsRank.length}</b><span>${mi >= 0 ? 'у вашего кандидата' : 'штабов в борьбе'}</span></div><div><b>${r.turnout.toFixed(1)}%</b><span>явка</span></div><div><b>${fmt(r.spoiled)}</b><span>испорченных бюллетеней</span></div></div>
   <div class="card"><h3>Рейтинг штабов</h3>${teamsRank.map((i, k) => { const c = r.cands[i], p = byId(PARTIES, c.party);
     return `<div class="res-row ${c.me ? 'me' : ''}"><div class="place">${k + 1}</div><div><b>${esc(c.team)}</b> <span class="small mute">· ${esc(c.name)}, ${p.short}</span>
     <div class="bar-o"><div class="bar-i" style="width:${c.pct}%;background:${p.color}"></div></div></div><div class="pct">${c.pct.toFixed(1)}%</div></div>`; }).join('') || '<p class="mute">Ни один штаб не зарегистрировал кандидата.</p>'}</div>
   <div class="card"><h3>Все кандидаты</h3>${r.order.map(i => { const c = r.cands[i], p = byId(PARTIES, c.party);
     return `<div class="res-row ${c.me ? 'me' : ''}"><div class="av">${c.bot ? logo(c.party, 44) : candFigure(c)}</div><div><b>${esc(c.name)}</b> <span class="small mute">${p.name}</span><br>${tag(c)}
     <div class="bar-o"><div class="bar-i" style="width:${c.pct}%;background:${p.color}"></div></div></div><div class="pct">${c.pct.toFixed(1)}%</div></div>`; }).join('')}
   <p class="small mute">Пришли ${fmt(r.voted)} из ${fmt(r.total)} избирателей. Проценты считаются от действительных бюллетеней.</p></div>
   <div class="card"><h3>По районам</h3><div class="scroll-x"><table class="dt"><tr><th>Район</th><th>Явка</th><th>Лидер</th></tr>
   ${DISTRICTS.map(d => { const bd = r.byD[d.id]; const lead = r.cands.reduce((a, c) => (c.byD[d.id] || 0) > (a.byD[d.id] || 0) ? c : a);
     return `<tr><td>${d.name}</td><td class="n">${(bd.voted / bd.total * 100).toFixed(0)}%</td><td>${esc(lead.name)} (${byId(PARTIES, lead.party).short})</td></tr>`; }).join('')}</table></div></div>`;
}
function postersHTML(b) {
  if (!b || !b.teams.length) return '<p class="mute">Пока ни один штаб не зарегистрировал кандидата.</p>';
  return `<div class="posters">${b.teams.map(t => { const c = clean(t.cand, t.team); if (!c) return '';
    return `<div><div style="font-size:9px">${poster(c)}</div><div class="small" style="margin-top:6px"><b>${esc(t.team)}</b></div></div>`; }).join('')}</div>`;
}
function roomChips(cur) {
  const list = ROOMS.map(r => r.room); if (cur && !list.includes(cur)) list.unshift(cur);
  if (list.length < 2) return '';
  return `<div class="filters">${list.map(r => { const x = ROOMS.find(y => y.room === r);
    return `<button class="chip ${r === cur ? 'on' : ''}" data-room="${esc(r)}">${esc(r)}${x ? ` · ${x.n}${x.closed ? ' · итоги' : ''}` : ''}</button>`; }).join('')}</div>`;
}
V.board = () => {
  const own = normRoom(S.room); const room = VIEW_ROOM || own; const b = BOARDS[room];
  const head = `<h2>Табло выборов</h2>${roomChips(room)}<p class="small mute">Группа ${esc(room)}${room !== own ? ' (чужая группа, только просмотр)' : ''}. Табло обновляется само.</p>`;
  if (!b) return head + `<div class="card">${BOARD_ERR ? esc(BOARD_ERR) : 'Загружаем данные избиркома…'}</div>`;
  if (!b.closed) return head + `<div class="card"><h3>Регистрация открыта</h3><p>Зарегистрировано штабов: <b>${b.teams.length}</b>. Итоги появятся у всех одновременно, когда преподаватель закроет выборы.</p></div>
    <h3>Предвыборные плакаты</h3>${postersHTML(b)}`;
  return head + resultsHTML(room, room === own ? S.team : '') + (room === own && S.submitted ? `<button class="btn" id="toReview" style="width:100%">Разбор нашей кампании</button>` : '');
};
V.board.bind = () => {
  document.querySelectorAll('[data-room]').forEach(b => b.onclick = async () => { VIEW_ROOM = b.dataset.room; render(); await loadBoard(VIEW_ROOM); render(); });
  const tr = $('#toReview'); if (tr) tr.onclick = () => go2(STEPS.findIndex(s => s.id === 'review'));
};

// опрос избиркома
let POLL = null;
function startPoll() {
  if (POLL) return;
  const tick = async () => {
    const id = TEACHER ? 'teacher' : STEPS[S.step].id;
    if (!['party', 'reg', 'board', 'review', 'teacher'].includes(id)) return;
    const room = TEACHER ? T_ROOM : (id === 'board' && VIEW_ROOM) || S.room; if (!normRoom(room)) return;
    const before = JSON.stringify(BOARDS[normRoom(room)] || null);
    const wasClosed = BOARDS[normRoom(room)] && BOARDS[normRoom(room)].closed;
    await loadBoard(room); if (id === 'board' || TEACHER) await loadRooms();
    const now = BOARDS[normRoom(room)];
    if (JSON.stringify(now || null) !== before && !document.activeElement.matches('input,textarea')) {
      if (now && now.closed && !wasClosed && !ANIM_DONE[normRoom(room)] && id === 'board') { ANIM_DONE[normRoom(room)] = 1; countAnim(room); }
      else render();
    }
  };
  tick(); POLL = setInterval(tick, 8000);
}
function countAnim(room) {
  const app = $('#app'); let n = 0;
  const r = resultFor(room, S.team); const total = r ? Math.round(r.voted) : 20000;
  app.innerHTML = `<section class="screen"><div class="hero" style="background-image:${photo('counting')};min-height:220px"><div class="in"><h1>Подсчёт голосов</h1><p>Избирком закрыл участки и вскрывает урны.</p></div></div>
    <div class="count-anim"><div class="big" id="cnt">0</div><div class="mute">бюллетеней подсчитано</div></div></section>`;
  const t = setInterval(() => { n = Math.min(total, n + Math.ceil(total / 40)); const el = $('#cnt'); if (el) el.textContent = fmt(n);
    if (n >= total) { clearInterval(t); setTimeout(() => { render(); window.scrollTo(0, 0); }, 500); } }, 50);
}

// ---------- пульт преподавателя ----------
const TEACHER = /[?&]teacher\b/.test(location.search);
let T_ROOM = '', T_PIN = '', T_MSG = '';
V.teacher = () => {
  const b = BOARDS[normRoom(T_ROOM)];
  return `<h2>Пульт преподавателя</h2>
  <div class="card"><div class="field"><label for="troom">Группа</label><input type="text" id="troom" value="${esc(T_ROOM)}" placeholder="Например: Э-116"></div>
   ${ROOMS.length ? `<div class="filters">${ROOMS.map(r => `<button class="chip ${r.room === normRoom(T_ROOM) ? 'on' : ''}" data-troom="${esc(r.room)}">${esc(r.room)} · ${r.n}${r.closed ? ' · закрыто' : ''}</button>`).join('')}</div>` : ''}
   <div class="field"><label for="tpin">PIN</label><input type="text" id="tpin" inputmode="numeric" value="${esc(T_PIN)}"></div>
   ${T_MSG ? `<div class="warn small">${esc(T_MSG)}</div>` : ''}
   ${b ? `<p><b>${b.teams.length}</b> штабов зарегистрировано. Выборы ${b.closed ? '<b>закрыты</b>, итоги видны всем' : '<b>открыты</b>'}.</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${b.closed ? '<button class="btn ghost" id="topen" style="border-color:#111">Открыть заново</button>' : '<button class="btn red" id="tclose">Закрыть выборы и показать итоги</button>'}</div>
   ${b.teams.length ? `<table class="dt" style="margin-top:12px"><tr><th>Штаб</th><th>Кандидат</th><th></th></tr>${b.teams.map(t => `<tr><td>${esc(t.team)}<div class="small mute">${esc(t.members)}</div></td><td>${esc((t.cand || {}).name || '')}, ${esc((byId(PARTIES, t.party) || {}).short || '')}</td><td><button class="chip" data-del="${esc(t.team)}">Удалить</button></td></tr>`).join('')}</table>` : ''}` : ''}
  </div>
  ${b ? (b.closed ? resultsHTML(T_ROOM, '') : `<h3>Предвыборные плакаты</h3>${postersHTML(b)}`) : ''}`;
};
V.teacher.bind = () => {
  $('#troom').onchange = async e => { T_ROOM = normRoom(e.target.value); T_MSG = ''; await loadBoard(T_ROOM); render(); };
  $('#tpin').oninput = e => { T_PIN = e.target.value.trim(); };
  document.querySelectorAll('[data-troom]').forEach(b => b.onclick = async () => { T_ROOM = b.dataset.troom; await loadBoard(T_ROOM); render(); });
  const run = async (action, extra = {}) => { try { const j = await api({ action, room: normRoom(T_ROOM), pin: T_PIN, ...extra }); BOARDS[j.room] = j; T_MSG = ''; await loadRooms(); } catch (e) { T_MSG = e.message; } render(); };
  const c = $('#tclose'); if (c) c.onclick = () => { if (window.confirm('Закрыть выборы в группе ' + normRoom(T_ROOM) + '?')) run('close'); };
  const o = $('#topen'); if (o) o.onclick = () => run('open');
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (window.confirm('Удалить штаб «' + b.dataset.del + '»?')) run('remove', { team: b.dataset.del }); });
};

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
  const r = stepOk(STEPS.findIndex(s => s.id === 'board')) ? result() : null;
  if (!r) return `<div class="card">Разбор откроется, когда преподаватель закроет выборы.</div>`;
  const mi = meIdx(r);
  if (mi < 0) return `<div class="card">Кандидата вашего штаба нет в бюллетене этой группы. Возможно, преподаватель удалил регистрацию.</div>`;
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
    <li>Что нужно сделать городу, чтобы на выборы пришли Янис Озолс и Даниэл Мурешан?</li></ol></div>`;
  return `<h2>Разбор выборов</h2>
   <div class="tabs">${tabs.map(([id, l]) => `<button class="chip ${tab === id ? 'on' : ''}" data-tab="${id}">${l}</button>`).join('')}</div>${body}
   <div class="card small"><b>Штаб:</b> ${esc(S.team)}${S.members ? ` · ${esc(S.members)}` : ''}<br><b>Кандидат:</b> ${esc(S.name)} (${byId(PARTIES, S.party).name}), ${r.cands[mi].pct.toFixed(1)}%, ${r.order.indexOf(mi) + 1}-е место
     <div style="margin-top:10px"><button class="btn ghost" id="reset">Начать новую кампанию</button></div></div>`;
};
V.review.bind = () => {
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  const rs = $('#reset'); if (rs) rs.onclick = () => { if (window.confirm('Начать новую кампанию? Нынешний кандидат останется в бюллетене группы.')) { S = fresh(); save(); render(); window.scrollTo(0, 0); } };
};

// ---------- каркас ----------
function go2(i) { S.step = i; save(); render(); window.scrollTo(0, 0); }
function renderSteps() {
  const fb = firstBad();
  $('#steps').innerHTML = STEPS.map((s, i) => `<button class="${i === S.step ? 'on' : ''} ${i < S.step && stepOk(i) ? 'done' : ''}" data-s="${i}" ${i > fb && !S.submitted ? 'disabled' : ''}>${i + 1}. ${s.label}</button>`).join('');
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go2(+b.dataset.s));
  const on = document.querySelector('.steps .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}
const HINT = { start: 'Введите название штаба', party: 'Выберите партию', bio: 'Имя, профессия и происхождение', prog: 'Нужно 5 пунктов и лозунг', camp: 'Распределите 10 единиц и выберите 2 союзников' };
function renderBar() {
  const id = STEPS[S.step].id, ok = stepOk(S.step);
  const REG = STEPS.findIndex(s => s.id === 'reg');
  let info = locked() && S.step < REG ? 'Кандидат зарегистрирован, изменить нельзя' : ok ? '' : (HINT[id] || '');
  if (id === 'reg' && !ok) info = '';
  if (id === 'board' && !ok) info = 'Ждём, когда преподаватель закроет выборы';
  if (id === 'start' && !ok) info = 'Введите группу и название штаба';
  if (id === 'camp' && !ok) info = `Ресурс: ${spent()}/10 · союзники: ${S.endorse.length}/2`;
  if (id === 'prog' && !ok) info = `Пунктов: ${S.points.length}/5${S.slogan || S.custom.trim() ? '' : ' · нужен лозунг'}`;
  const nextLabel = id === 'camp' ? 'К регистрации' : id === 'board' ? 'Разбор' : 'Далее';
  $('#bar').innerHTML = `${S.step > 0 ? '<button class="btn ghost" id="back">Назад</button>' : ''}<div class="info">${info}</div>
    ${S.step < STEPS.length - 1 && (id !== 'reg' || S.submitted) ? `<button class="btn" id="next" ${ok ? '' : 'disabled'}>${nextLabel}</button>` : ''}`;
  const b = $('#back'); if (b) b.onclick = () => go2(S.step - 1);
  const n = $('#next'); if (n) n.onclick = () => { if (stepOk(S.step)) go2(S.step + 1); };
}
function render() {
  if (TEACHER) { $('#steps').innerHTML = ''; $('#bar').style.display = 'none'; $('#app').innerHTML = `<section class="screen">${V.teacher()}</section>`; V.teacher.bind(); return; }
  const id = STEPS[S.step].id;
  $('#app').innerHTML = `<section class="screen">${V[id]()}</section>`;
  if (V[id].bind) V[id].bind();
  if (locked() && S.step < STEPS.findIndex(s => s.id === 'reg')) document.querySelectorAll('#app button.opt,#app .point,#app .party,#app .stepper button,#app input,#app textarea').forEach(el => { el.style.pointerEvents = 'none'; if ('disabled' in el) el.disabled = true; });
  renderSteps(); renderBar();
}
if (S.step > firstBad() && !S.submitted) S.step = firstBad();
render();
startPoll();
})();
