/* ميقات — قالب عمرة وحج. كل البيانات والتفاعل هنا. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms — بدّله بمفتاحك
const WA_NUMBER = '447700900123'; // رقم واتساب الديمو (رقم بريطاني محجوز للأمثلة) — بدّله برقمك بكود الدولة

/* العملات: الأسعار الأساسية بالدولار، والتحويل تقريبي وبيتظبط من هنا.
   عايز عملة تانية؟ ضيف سطر واحد بالشكل ده: CUR: { name: 'اسمها', sym: 'رمزها', rate: 1, step: 1 } */
const CURRENCIES = {
  USD: { name: 'دولار أمريكي', sym: '$',   rate: 1,    step: 1 },
  EUR: { name: 'يورو',        sym: '€',   rate: 0.92, step: 1 },
  GBP: { name: 'جنيه إسترليني', sym: '£', rate: 0.79, step: 1 },
  AED: { name: 'درهم إماراتي', sym: 'د.إ', rate: 3.67, step: 1 },
  SAR: { name: 'ريال سعودي',  sym: 'ر.س', rate: 3.75, step: 1 },
};

const ROOMS = {
  quad:   { label: 'غرفة رباعية', mult: 1 },
  triple: { label: 'غرفة ثلاثية', mult: 1.12 },
  double: { label: 'غرفة ثنائية', mult: 1.28 },
  single: { label: 'غرفة فردية', mult: 1.6 },
};

const ADDON_PRICE = 60; // تمديد المدينة 3 أيام — للفرد، بالدولار (زي باقي الأسعار)

const PROGRAMS = [
  {
    id: 'umrah-economy',
    track: 'umrah',
    name: 'عمرة اقتصادية',
    tag: 'الأوفر',
    days: '10 أيام / 9 ليالٍ',
    depart: '12 ديسمبر 2026',
    priceQuad: 549,
    seatsTotal: 45,
    seatsLeft: 11,
    makkah: 'فندق 3 نجوم — العزيزية',
    makkahDist: '1.1 كم',
    madinah: 'فندق 3 نجوم — قرب الحرم',
    flight: 'مباشر — بدون ترانزيت',
    itinerary: [
      ['الوصول والتحضير', 'استقبال في مطار جدة، ونقل للفندق في العزيزية. بنسلّمك حقيبة المعتمر: إحرام، دليل مناسك مكتوب، وشريحة بيانات. وميعاد أول طواف بعد الراحة.'],
      ['العمرة', 'الإحرام من الميقات، والطواف والسعي والتقصير. مندوب ميقات معاك خطوة بخطوة، والمجموعة صغيرة (15 فرد كحد أقصى).'],
      ['جولة المشاعر', 'منى ومزدلفة وعرفات وجبل النور في نص يوم، وبعدها وقت حر في الحرم.'],
      ['يوم في الحرم', 'يوم كامل حر، ودرس فقه بعد العصر في قاعة الفندق.'],
      ['المدينة المنورة', 'الانتقال للمدينة، والتسكين في فندق قريب من الحرم، وزيارة الروضة بالتصريح.'],
      ['العودة', 'تسوق الهدايا، وتسليم الفندق، والنقل للمطار ورحلة العودة.'],
    ],
  },
  {
    id: 'umrah-comfort',
    track: 'umrah',
    name: 'عمرة مريحة',
    tag: 'الأكثر حجزًا',
    days: '12 يوم / 11 ليلة',
    depart: '26 ديسمبر 2026',
    priceQuad: 849,
    seatsTotal: 30,
    seatsLeft: 6,
    makkah: 'فندق 4 نجوم — أجياد',
    makkahDist: '600 م',
    madinah: 'فندق 4 نجوم — قرب الحرم',
    flight: 'مباشر — بدون ترانزيت',
    itinerary: [
      ['الوصول', 'استقبال في المطار، ونقل مباشر لفندق أجياد على بعد 600 م من الحرم. عشاء في الفندق، وراحة.'],
      ['العمرة', 'الإحرام من الميقات، والطواف والسعي. مندوب معاك، وعربية متاحة لكبار السن.'],
      ['جولة المشاعر', 'منى ومزدلفة وعرفات، بشرح من شيخ المجموعة، وبعدها وقت حر.'],
      ['يوم في الحرم', 'وقت حر، ودرس فقه، وميعاد جماعي للدعاء بعد العشاء.'],
      ['المدينة المنورة', 'الانتقال للمدينة، وتسكين على 250 م من الحرم، وزيارة الروضة بالتصريح.'],
      ['زيارة المدينة', 'قباء وأحد ومسجد القبلتين في نص يوم، وباقي اليوم حر.'],
      ['يوم حر', 'وقت حر أو عمرة تطوع من التنعيم للراغبين (اختيارية).'],
      ['العودة', 'تسوق الهدايا، وتسليم الفندق، ورحلة العودة.'],
    ],
  },
  {
    id: 'umrah-ramadan',
    track: 'umrah',
    name: 'عمرة أول رمضان',
    tag: 'موسم',
    days: '10 أيام / 9 ليالٍ',
    depart: '9 فبراير 2027',
    priceQuad: 1090,
    seatsTotal: 40,
    seatsLeft: 18,
    makkah: 'فندق 4 نجوم — أجياد',
    makkahDist: '700 م',
    madinah: 'فندق 4 نجوم — قرب الحرم',
    flight: 'مباشر — بدون ترانزيت',
    itinerary: [
      ['الوصول', 'استقبال في المطار، ونقل للفندق، وسحور أول يوم في الفندق.'],
      ['العمرة', 'الإحرام من الميقات، والطواف والسعي، والعودة قبل الإفطار.'],
      ['العشر الأولى', 'التنقل للحرم قبل الإفطار بساعة، وإفطار في الحرم أو الفندق حسب اختيارك.'],
      ['درس يومي', 'درس فقه بعد صلاة العصر في قاعة الفندق، مع شيخ المجموعة.'],
      ['المدينة المنورة', 'الانتقال للمدينة، والتسكين قريب من الحرم، وزيارة الروضة بالتصريح.'],
      ['العودة', 'تسوق الهدايا، والعودة للقاهرة قبل ليلة القدر.'],
    ],
  },
  {
    id: 'umrah-luxury',
    track: 'umrah',
    name: 'عمرة فاخرة',
    tag: 'أقرب للحرم',
    days: '9 أيام / 8 ليالٍ',
    depart: '9 يناير 2027',
    priceQuad: 1429,
    seatsTotal: 20,
    seatsLeft: 4,
    makkah: 'فندق 5 نجوم — أمام الحرم',
    makkahDist: '150 م',
    madinah: 'فندق 5 نجوم — أمام الحرم',
    flight: 'مباشر — مرن',
    itinerary: [
      ['الوصول', 'استقبال في المطار، ونقل خاص لفندق أمام الحرم مباشرة. تسكين فوري.'],
      ['العمرة', 'الإحرام من الميقات، والطواف والسعي مع مرشد خاص للمجموعة.'],
      ['الحرم', 'وقت حر، مع خدمة نقل بالباص الخاص للتنقلات القصيرة.'],
      ['جولة المشاعر', 'جولة خاصة على المشاعر في سيارة، وميعاد مرن.'],
      ['المدينة المنورة', 'الانتقال للمدينة، وفندق أمام الحرم، وزيارة الروضة بالتصريح.'],
      ['العودة', 'تسوق الهدايا، وتسليم الفندق، ورحلة العودة.'],
    ],
  },
  {
    id: 'hajj-individual',
    track: 'hajj',
    name: 'حج أفراد — كامل',
    tag: 'مخيم مكيّف',
    days: '21 يوم / 20 ليلة',
    depart: '4 مايو 2027',
    priceQuad: 5950,
    seatsTotal: 25,
    seatsLeft: 12,
    makkah: 'فندق 4 نجوم — أجياد + مخيم منى مكيّف',
    makkahDist: '900 م',
    madinah: 'فندق 4 نجوم — قرب الحرم',
    flight: 'مباشر — بدون ترانزيت',
    itinerary: [
      ['الإحرام والتلبية', 'الإحرام من الميقات، والتلبية، ودخول مكة. إقامة في فندق أجياد.'],
      ['منى — يوم التروية', 'الانتقال لمخيم منى المكيّف يوم 8 ذو الحجة، والصلاة والراحة.'],
      ['يوم عرفة', 'الوقوف بعرفة من الزوال للمغرب، والدعاء، ثم النفرة لمزدلفة.'],
      ['مزدلفة', 'المبيت في مزدلفة، وجمع الجمرات، والتحرك لمنى.'],
      ['رمي الجمرات', 'رمي جمرة العقبة، والهدي، والحلق أو التقصير، ثم طواف الإفاضة.'],
      ['أيام التشريق', 'المبيت في منى، ورمي الجمرات الثلاث بعد الزوال كل يوم.'],
      ['المدينة المنورة', 'الانتقال للمدينة، والزيارة، والروضة بالتصريح.'],
      ['العودة', 'طواف الوداع، وتسليم الفندق، ورحلة العودة.'],
    ],
  },
  {
    id: 'hajj-economy',
    track: 'hajj',
    name: 'حج أفراد — اقتصادي',
    tag: 'الأوفر',
    days: '18 يوم / 17 ليلة',
    depart: '4 مايو 2027',
    priceQuad: 4490,
    seatsTotal: 20,
    seatsLeft: 9,
    makkah: 'فندق 3 نجوم — العزيزية + مخيم منى',
    makkahDist: '1.4 كم',
    madinah: 'فندق 3 نجوم — قرب الحرم',
    flight: 'مباشر — بدون ترانزيت',
    itinerary: [
      ['الإحرام والتلبية', 'الإحرام من الميقات، ودخول مكة، والإقامة في العزيزية مع نقل مستمر للحرم.'],
      ['منى — يوم التروية', 'الانتقال لمخيم منى يوم 8 ذو الحجة.'],
      ['يوم عرفة', 'الوقوف بعرفة، ثم النفرة لمزدلفة والمبيت.'],
      ['رمي الجمرات', 'رمي جمرة العقبة، والهدي، والحلق، ثم طواف الإفاضة.'],
      ['أيام التشريق', 'المبيت في منى ورمي الجمرات الثلاث كل يوم بعد الزوال.'],
      ['المدينة والعودة', 'الانتقال للمدينة، والزيارة، ثم طواف الوداع ورحلة العودة.'],
    ],
  },
];

const state = { track: 'umrah', program: 'umrah-comfort', room: 'quad', people: 2, addon: false, currency: 'USD' };

const $ = (id) => document.getElementById(id);
const money = (n) => Math.round(n).toLocaleString('en-US');

/* يحوّل السعر من الدولار (الأساس) للعملة المختارة ويطلع نص جاهز بالرمز */
function fmt(usd) {
  const c = CURRENCIES[state.currency];
  const v = Math.round((usd * c.rate) / c.step) * c.step;
  return `${money(v)} ${c.sym}`;
}
const byId = (id) => PROGRAMS.find((p) => p.id === id);

/* ——— لوحة الرحلات ——— */
function renderBoard() {
  const list = $('board-list');
  const rows = PROGRAMS.filter((p) => p.track === state.track);
  list.innerHTML = '';
  rows.forEach((p) => {
    const taken = p.seatsTotal - p.seatsLeft;
    const pct = Math.round((taken / p.seatsTotal) * 100);
    const li = document.createElement('li');
    li.innerHTML = `
      <button class="board-row" type="button" data-program="${p.id}">
        <span class="board-name">${p.name}<span class="board-date">${p.depart}</span></span>
        <span class="board-price">${fmt(p.priceQuad)}</span>
        <span class="board-seats">
          <span>متبقي ${p.seatsLeft} من ${p.seatsTotal}</span>
          <span class="bar"><i style="width:${pct}%"></i></span>
        </span>
      </button>`;
    list.appendChild(li);
  });
  const left = rows.reduce((s, p) => s + p.seatsLeft, 0);
  $('board-foot').textContent =
    state.track === 'umrah'
      ? `${rows.length} برامج عمرة قادمة · ${left} مكان متبقي في إجمالي الرحلات`
      : `${rows.length} برامج حج · التسجيل مبني على قوائم القرعة الرسمية`;
  document.querySelectorAll('.board-tab').forEach((b) => {
    const on = b.dataset.track === state.track;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', String(on));
  });
}

/* ——— جدول المقارنة ——— */
function renderTable() {
  const body = $('compare-body');
  body.innerHTML = '';
  PROGRAMS.forEach((p) => {
    const taken = p.seatsTotal - p.seatsLeft;
    const pct = Math.round((taken / p.seatsTotal) * 100);
    const tr = document.createElement('tr');
    tr.dataset.program = p.id;
    if (p.id === state.program) tr.classList.add('is-picked');
    tr.innerHTML = `
      <td class="c-name" data-label="البرنامج">${p.name}<small>${p.tag}</small></td>
      <td class="c-muted" data-label="المدة">${p.days}</td>
      <td class="c-muted" data-label="السكن في مكة">${p.makkah}</td>
      <td class="c-muted" data-label="المسافة للحرم">${p.makkahDist}</td>
      <td class="c-muted" data-label="السكن في المدينة">${p.madinah}</td>
      <td class="c-muted" data-label="الطيران">${p.flight}</td>
      <td data-label="الأماكن">
        <span class="seats-mini">
          <span>${p.seatsLeft} من ${p.seatsTotal}</span>
          <span class="bar"><i style="width:${pct}%"></i></span>
        </span>
      </td>
      <td class="c-price" data-label="السعر للفرد">${fmt(p.priceQuad)}<small>للفرد · غرفة رباعية</small></td>
      <td class="c-pick" data-label=""><button class="pick${p.id === state.program ? ' is-on' : ''}" type="button" data-pick="${p.id}">${p.id === state.program ? 'مختار' : 'اختار'}</button></td>`;
    body.appendChild(tr);
  });
}

/* ——— برنامج الرحلة ——— */
function renderPlan() {
  const p = byId(state.program);
  $('plan-title').textContent = `${p.name} — يوم بيوم`;
  const list = $('plan-list');
  list.innerHTML = '';
  p.itinerary.forEach(([title, text], i) => {
    const d = document.createElement('details');
    d.className = 'day';
    if (i === 0) d.open = true;
    d.innerHTML = `<summary><span class="day-num">${i + 1}</span>${title}</summary><p>${text}</p>`;
    list.appendChild(d);
  });
}

/* ——— الحاسبة ——— */
function priceFor(p, roomKey) {
  return p.priceQuad * ROOMS[roomKey].mult;
}

function renderCalc() {
  const p = byId(state.program);
  const perBase = priceFor(p, state.room);
  const addonPer = state.addon && p.track === 'umrah' ? ADDON_PRICE : 0;
  const per = perBase + addonPer;
  const total = per * state.people;

  $('sum-per').textContent = fmt(per);
  $('sum-total').textContent = `${fmt(total)} إجمالي لـ ${state.people} ${state.people === 1 ? 'فرد' : 'أفراد'}`;

  const lines = $('sum-lines');
  lines.innerHTML = '';
  const add = (k, v) => {
    const div = document.createElement('div');
    div.innerHTML = `<dt>${k}</dt><dd>${v}</dd>`;
    lines.appendChild(div);
  };
  add(p.name, fmt(perBase));
  add(ROOMS[state.room].label, `${state.room === 'quad' ? 'السعر الأساسي' : '+ ' + Math.round((ROOMS[state.room].mult - 1) * 100) + '٪'}`);
  if (addonPer) add('تمديد المدينة 3 أيام', fmt(addonPer));
  add('التنقلات', 'مشمولة');
  add('ملف التأشيرة', 'بنجهّزه معاك');

  const taken = p.seatsTotal - p.seatsLeft;
  $('sum-seats-text').innerHTML = `<span>متبقي ${p.seatsLeft} من ${p.seatsTotal} مكان</span><span>${p.depart}</span>`;
  $('sum-bar').style.width = Math.round((taken / p.seatsTotal) * 100) + '%';

  const warn = $('sum-warn');
  if (state.people > p.seatsLeft) {
    warn.hidden = false;
    warn.textContent = `الأماكن المتبقية في ${p.name} ${p.seatsLeft} بس. لو عددكم ${state.people}، كلّمنا نقولك أقرب ميعاد بديل.`;
  } else {
    warn.hidden = true;
  }

  const addonWrap = $('c-addon-wrap');
  const isUmrah = p.track === 'umrah';
  addonWrap.classList.toggle('is-off', !isUmrah);
  $('c-addon').disabled = !isUmrah;
  $('c-addon-price').textContent = `+${fmt(ADDON_PRICE)} للفرد · للعمرة بس`;
  if (!isUmrah) { $('c-addon').checked = false; state.addon = false; }

  $('c-people').textContent = state.people;
  $('c-minus').disabled = state.people <= 1;
  $('c-plus').disabled = state.people >= 8;
  document.querySelectorAll('#c-room .chip').forEach((c) => {
    const on = c.dataset.room === state.room;
    c.classList.toggle('is-on', on);
    c.setAttribute('aria-checked', String(on));
  });
  $('c-program').value = state.program;
}

function syncForm() {
  const p = byId(state.program);
  $('f-program').value = p.id;
  $('f-people').value = String(state.people);
}

function selectProgram(id, opts = {}) {
  const p = byId(id);
  if (!p) return;
  state.program = id;
  state.track = p.track;
  renderBoard();
  renderTable();
  renderPlan();
  renderCalc();
  syncForm();
  if (opts.scrollTo) {
    const target = $(opts.scrollTo);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ——— الفورم ——— */
function fillCurrency() {
  const sel = $('cur');
  sel.innerHTML = '';
  Object.keys(CURRENCIES).forEach((code) => {
    sel.appendChild(new Option(`${code} · ${CURRENCIES[code].name}`, code));
  });
  sel.value = state.currency;
}

function fillSelects() {
  const progSel = $('c-program');
  const formSel = $('f-program');
  progSel.innerHTML = '';
  formSel.innerHTML = '';
  [['umrah', 'برامج العمرة'], ['hajj', 'برامج الحج']].forEach(([track, label]) => {
    const g1 = document.createElement('optgroup');
    g1.label = label;
    const g2 = document.createElement('optgroup');
    g2.label = label;
    PROGRAMS.filter((p) => p.track === track).forEach((p) => {
      const o1 = new Option(`${p.name} — ${p.depart}`, p.id);
      const o2 = new Option(`${p.name} — ${p.depart}`, p.id);
      g1.appendChild(o1);
      g2.appendChild(o2);
    });
    progSel.appendChild(g1);
    formSel.appendChild(g2);
  });
  const peopleSel = $('f-people');
  peopleSel.innerHTML = '';
  for (let i = 1; i <= 8; i++) peopleSel.appendChild(new Option(String(i), String(i)));
}

function setError(field, msg) {
  const input = $(field === 'name' ? 'f-name' : 'f-phone');
  const err = $(field === 'name' ? 'err-name' : 'err-phone');
  if (msg) {
    input.classList.add('is-bad');
    err.textContent = msg;
    err.hidden = false;
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.classList.remove('is-bad');
    err.hidden = true;
    input.removeAttribute('aria-invalid');
  }
}

function validPhone(raw) {
  const digits = raw.replace(/[\s\-().]/g, '');
  return /^\+?\d{7,15}$/.test(digits);
}

async function submitForm(e) {
  e.preventDefault();
  const name = $('f-name').value.trim();
  const phone = $('f-phone').value.trim();
  const status = $('form-status');
  const fallback = $('form-fallback');
  const btn = $('form-submit');
  let ok = true;

  if (name.length < 3) { setError('name', 'اكتب الاسم الكامل زي ما هو في جواز السفر.'); ok = false; }
  else setError('name', '');

  if (!validPhone(phone)) { setError('phone', 'اكتب رقم واتساب صحيح مع كود الدولة، مثال +44 7700 900123.'); ok = false; }
  else setError('phone', '');

  if (!ok) {
    status.hidden = true;
    fallback.hidden = true;
    return;
  }

  const program = byId($('f-program').value);
  const payload = {
    access_key: FORM_KEY,
    subject: `طلب حجز — ${program.name} — ${name}`,
    from_name: 'ميقات — طلب حجز',
    name,
    phone,
    program: `${program.name} (${program.depart})`,
    people: $('f-people').value,
    notes: $('f-notes').value.trim() || '—',
  };

  btn.disabled = true;
  btn.textContent = 'بنجهّز طلبك…';
  status.hidden = true;

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || data.success === false) throw new Error(data.message || 'send failed');
    status.hidden = false;
    status.classList.remove('is-error');
    status.textContent = `وصلنا طلبك يا ${name.split(' ')[0]}. بنكلمك على واتساب على ${phone} في نفس اليوم، من 9 ص لـ 9 م.`;
    fallback.hidden = false;
    e.target.reset();
    $('f-program').value = state.program;
    $('f-people').value = String(state.people);
  } catch (err) {
    status.hidden = false;
    status.classList.add('is-error');
    status.textContent = 'مش قادرين نبعت الطلب دلوقتي. جرّب تاني، أو كلّمنا على واتساب مباشرة.';
    fallback.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'ابعت الطلب';
  }
}

/* ——— التشغيل ——— */
document.addEventListener('DOMContentLoaded', () => {
  fillSelects();

  document.querySelectorAll('.board-tab').forEach((b) => {
    b.addEventListener('click', () => {
      state.track = b.dataset.track;
      renderBoard();
    });
  });

  $('board-list').addEventListener('click', (e) => {
    const row = e.target.closest('[data-program]');
    if (row) selectProgram(row.dataset.program, { scrollTo: 'plan' });
  });

  $('compare-body').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick]');
    if (btn) selectProgram(btn.dataset.pick);
  });

  $('c-program').addEventListener('change', (e) => selectProgram(e.target.value));

  document.querySelectorAll('#c-room .chip').forEach((c) => {
    c.addEventListener('click', () => { state.room = c.dataset.room; renderCalc(); });
  });

  $('c-minus').addEventListener('click', () => {
    state.people = Math.max(1, state.people - 1);
    renderCalc(); syncForm();
  });
  $('c-plus').addEventListener('click', () => {
    state.people = Math.min(8, state.people + 1);
    renderCalc(); syncForm();
  });
  $('c-addon').addEventListener('change', (e) => { state.addon = e.target.checked; renderCalc(); });

  $('sum-cta').addEventListener('click', () => { syncForm(); });

  fillCurrency();
  $('cur').addEventListener('change', (e) => {
    state.currency = e.target.value;
    renderBoard();
    renderTable();
    renderCalc();
  });

  $('book-form').addEventListener('submit', submitForm);
  $('f-name').addEventListener('input', () => setError('name', ''));
  $('f-phone').addEventListener('input', () => setError('phone', ''));
  $('f-program').addEventListener('change', (e) => selectProgram(e.target.value));
  $('f-people').addEventListener('change', (e) => { state.people = Number(e.target.value); renderCalc(); });

  renderBoard();
  renderTable();
  renderPlan();
  renderCalc();
  syncForm();
});
