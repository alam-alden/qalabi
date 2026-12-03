/* خط — مصنع محتوى.
   الباقات والمواعيد والعملات هنا. لا يوجد أي طلب خارجي في هذا الملف. */

/* ——— 1) العملات ——— */
const CURRENCIES = {
  USD: { name: 'دولار أمريكي', sym: '$',   rate: 1 },
  EUR: { name: 'يورو',        sym: '€',   rate: 0.92 },
  GBP: { name: 'جنيه إسترليني', sym: '£', rate: 0.79 },
  AED: { name: 'درهم إماراتي', sym: 'د.إ', rate: 3.67 },
  SAR: { name: 'ريال سعودي',  sym: 'ر.س', rate: 3.75 },
  QAR: { name: 'ريال قطري',   sym: 'ر.ق', rate: 3.64 },
  KWD: { name: 'دينار كويتي', sym: 'د.ك', rate: 0.31 },
};
const CUR_KEY = 'khat.currency';
let currentCur = 'USD';

function roundPrice(v) {
  if (v >= 10000) return Math.round(v / 100) * 100;
  if (v >= 1000) return Math.round(v / 10) * 10;
  if (v >= 100) return Math.round(v);
  return Math.round(v * 10) / 10;
}
function money(usd, code) {
  const c = CURRENCIES[code || currentCur] || CURRENCIES.USD;
  const v = roundPrice(usd * c.rate);
  const n = v.toLocaleString('en-US', { maximumFractionDigits: v < 100 ? 1 : 0 });
  return n + ' ' + c.sym;
}

/* ——— 2) الباقات ——— */
const PACKS = {
  week: {
    name: 'أسبوعية',
    kicker: 'للتجربة أو الحملة القصيرة',
    desc: 'أسبوع كامل من المحتوى لاختبار الإيقاع قبل الالتزام الشهري. مناسبة أيضًا لحملة إطلاق قصيرة.',
    price: 480,
    unit: 'لكل أسبوع',
    items: [
      '5 منشورات مكتوبة ومصمّمة',
      '3 ستوريز بتصميم متحرك بسيط',
      'جدول نشر بالتواريخ والنصوص',
      'مراجعة واحدة مجمّعة',
    ],
    meta: [['التسليم', '3 أيام عمل'], ['الدفعات', 'دفعة واحدة'], ['المراجعات', 'مراجعة واحدة'], ['الحد الأدنى', 'أسبوع واحد']],
  },
  half: {
    name: 'نصف شهرية',
    kicker: 'الباقة الأكثر اختيارًا',
    desc: 'إيقاع مناسب لحساب ينشر ثلاث مرات أسبوعيًا ويحتاج مقاطع قصيرة بين المنشورات.',
    price: 1100,
    unit: 'لكل 15 يومًا',
    items: [
      '12 منشورًا مكتوبًا ومصمّمًا',
      '8 ستوريز بتصميم متحرك',
      'مقطعان قصيران (ريلز) بالمونتاج',
      'جدول نشر كامل للمدة',
      'مراجعتان مجمّعتان',
    ],
    meta: [['التسليم', '5 أيام عمل'], ['الدفعات', 'دفعتان'], ['المراجعات', 'مراجعتان'], ['الحد الأدنى', '15 يومًا']],
  },
  month: {
    name: 'شهرية',
    kicker: 'الأوفر لكل منشور',
    desc: 'شهر كامل بإيقاع ثابت، مع تقرير أداء في نهايته يوضح ما نُشر وما نُفّذ وما يستحق التكرار.',
    price: 2000,
    unit: 'شهريًا',
    items: [
      '24 منشورًا مكتوبًا ومصمّمًا',
      '16 ستوري بتصميم متحرك',
      '6 مقاطع قصيرة (ريلز) بالمونتاج',
      'جدول نشر شهري + تقرير أداء',
      'مراجعتان أسبوعيتان',
      'جلسة تخطيط شهرية',
    ],
    meta: [['التسليم', '7 أيام عمل'], ['الدفعات', 'دفعتان'], ['المراجعات', 'أسبوعيتان'], ['الحد الأدنى', 'شهر واحد']],
  },
};

let currentPack = 'half';

function renderPack(key) {
  const p = PACKS[key];
  if (!p) return;
  currentPack = key;

  const set = function (id, text) { const el = document.getElementById(id); if (el) el.textContent = text; };
  set('pack-kicker', p.kicker);
  set('pack-title', p.name);
  set('pack-desc', p.desc);
  set('pack-price-note', p.unit);

  const priceEl = document.getElementById('pack-price');
  if (priceEl) {
    priceEl.setAttribute('data-usd', String(p.price));
    priceEl.textContent = money(p.price);
  }

  const list = document.getElementById('pack-items');
  if (list) list.innerHTML = p.items.map(function (t) { return '<li>' + t + '</li>'; }).join('');

  const meta = document.getElementById('pack-meta');
  if (meta) {
    meta.innerHTML = p.meta.map(function (pair) {
      return '<div><dt>' + pair[0] + '</dt><dd>' + pair[1] + '</dd></div>';
    }).join('');
  }

  document.querySelectorAll('.tab').forEach(function (tab) {
    const on = tab.getAttribute('data-pack') === key;
    tab.classList.toggle('is-on', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
    tab.setAttribute('tabindex', on ? '0' : '-1');
  });

  const panel = document.getElementById('pack-panel');
  const activeTab = document.querySelector('.tab.is-on');
  if (panel && activeTab) panel.setAttribute('aria-labelledby', activeTab.id);

  updateSlotMessage();
}

function initPacks() {
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () { renderPack(tab.getAttribute('data-pack')); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const keys = Object.keys(PACKS);
      const i = keys.indexOf(tab.getAttribute('data-pack'));
      const next = e.key === 'ArrowLeft' ? (i + 1) % keys.length : (i - 1 + keys.length) % keys.length;
      renderPack(keys[next]);
      const el = document.querySelector('.tab[data-pack="' + keys[next] + '"]');
      if (el) el.focus();
    });
  });
  renderPack(currentPack);
}

/* ——— 3) العملة ——— */
function applyCurrency(code) {
  if (!CURRENCIES[code]) code = 'USD';
  currentCur = code;
  const sel = document.getElementById('cur');
  if (sel && sel.value !== code) sel.value = code;
  try { localStorage.setItem(CUR_KEY, code); } catch (e) {}
  renderPack(currentPack);
}

function initCurrency() {
  const sel = document.getElementById('cur');
  if (!sel) return;
  sel.innerHTML = Object.keys(CURRENCIES).map(function (code) {
    return '<option value="' + code + '">' + CURRENCIES[code].name + '</option>';
  }).join('');
  let saved = 'USD';
  try { saved = localStorage.getItem(CUR_KEY) || 'USD'; } catch (e) {}
  applyCurrency(saved);
  sel.addEventListener('change', function () { applyCurrency(sel.value); });
}

/* ——— 4) المواعيد ———
   المواعيد تُبنى من تاريخ اليوم: سبعة أيام تبدأ من الغد، وثلاثة أوقات يوميًا.
   المحجوز ثابت بشكل مقصود (لا سيرفر)، ويمكنك تعديل BOOKED يدويًا. */
const SLOT_TIMES = ['10:00', '13:00', '17:00'];
const BOOKED = ['1-1', '2-0', '3-2', '4-1', '6-0']; /* يوم-وقت */

let selectedSlot = null;

function arabicDay(d) {
  return new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long' }).format(d);
}
function arabicDate(d) {
  return new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long' }).format(d);
}
function slotPhrase() {
  if (!selectedSlot) return '';
  const t = SLOT_TIMES[selectedSlot.slot];
  const part = selectedSlot.slot === 0 ? 'صباحًا' : selectedSlot.slot === 1 ? 'ظهرًا' : 'مساءً';
  return arabicDay(selectedSlot.date) + ' ' + arabicDate(selectedSlot.date) + ' · ' + t + ' ' + part;
}

function buildSlots() {
  const grid = document.getElementById('slot-grid');
  if (!grid) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let d = 0; d < 7; d++) {
    const date = new Date(today.getTime());
    date.setDate(today.getDate() + 1 + d);

    const col = document.createElement('div');
    col.className = 'slot-day';

    const head = document.createElement('p');
    head.className = 'slot-day-name';
    head.innerHTML = arabicDay(date) + '<b>' + arabicDate(date) + '</b>';
    col.appendChild(head);

    let openCount = 0;
    SLOT_TIMES.forEach(function (time, s) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.textContent = time;
      const isBooked = BOOKED.indexOf(d + '-' + s) !== -1;
      if (isBooked) {
        btn.disabled = true;
        btn.setAttribute('aria-label', 'محجوز ' + time);
      } else {
        openCount++;
        btn.setAttribute('aria-label', 'متاح ' + time + ' — ' + arabicDay(date) + ' ' + arabicDate(date));
        btn.addEventListener('click', function () {
          grid.querySelectorAll('.slot-btn.is-on').forEach(function (b) { b.classList.remove('is-on'); });
          btn.classList.add('is-on');
          selectedSlot = { date: date, slot: s, time: time };
          updateSlotMessage();
        });
      }
      col.appendChild(btn);
    });

    if (openCount === 0) col.classList.add('is-full');
    grid.appendChild(col);
  }
}

function updateSlotMessage() {
  const picked = document.getElementById('slot-picked');
  const note = document.getElementById('slot-note');
  const cta = document.getElementById('slot-cta');
  if (!picked) return;

  if (!selectedSlot) {
    picked.textContent = 'لم تختر موعدًا بعد';
    if (note) note.textContent = 'اختر يومًا ثم وقتًا. الجلسة عبر مكالمة صوتية أو فيديو، بحسب ما يناسبك.';
    if (cta) {
      cta.classList.add('is-off');
      cta.setAttribute('aria-disabled', 'true');
      cta.setAttribute('href', 'mailto:studio@example.com');
    }
    return;
  }

  const phrase = slotPhrase();
  picked.textContent = phrase;
  if (note) note.textContent = 'المدة 45 دقيقة، بدون مقابل. سنرسل تأكيدًا وتذكيرًا قبل الموعد بيوم.';

  if (cta) {
    cta.classList.remove('is-off');
    cta.removeAttribute('aria-disabled');
    const subject = 'تأكيد موعد جلسة تخطيط — ' + phrase;
    const body = 'مرحبًا،\n\nأرغب في حجز جلسة التخطيط:\nالموعد: ' + phrase +
      '\nالباقة المهتم بها: ' + PACKS[currentPack].name +
      '\n\nاسم الجهة:\nرقم التواصل:\n';
    cta.setAttribute('href', 'mailto:studio@example.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
  }
}

/* ——— 5) الإقلاع ——— */
document.addEventListener('DOMContentLoaded', function () {
  initCurrency();
  initPacks();
  buildSlots();
  updateSlotMessage();
});
