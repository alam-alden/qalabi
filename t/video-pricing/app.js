/* ميزان — حاسبة أسعار الفيديو.
   كل الأسعار والمعادلات هنا في مكان واحد. لا يوجد أي طلب خارجي في هذا الملف. */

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
const CUR_KEY = 'mizan.currency';
let currentCur = 'USD';

/* ——— 2) نموذج التسعير ———
   عدّل الأرقام هنا فقط، وكل الصفحة والحاسبة تتحرك معها. */
const PRICING = {
  base: { ad: 1200, film: 2600, social: 700, motion: 1500 },
  typeName: { ad: 'إعلان قصير', film: 'فيلم أو قصة', social: 'محتوى منصات', motion: 'موشن جرافيك' },
  dur: { 15: 0.75, 30: 1, 60: 1.35, 90: 1.6, 120: 1.85 },
  level: { standard: 1, premium: 1.45 },
  levelName: { standard: 'إنتاج أساسي', premium: 'إنتاج متقدم' },
  baseDays: { ad: 7, film: 14, social: 5, motion: 8 },
  discounts: [{ min: 6, rate: 0.15 }, { min: 3, rate: 0.08 }],
  rushRate: 0.25,
  rushDays: 2,
  maxQty: 10,
};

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

function applyCurrency(code) {
  if (!CURRENCIES[code]) code = 'USD';
  currentCur = code;
  document.querySelectorAll('[data-usd]').forEach(function (el) {
    const usd = parseFloat(el.getAttribute('data-usd'));
    if (!isNaN(usd)) el.textContent = money(usd, code);
  });
  const sel = document.getElementById('cur');
  if (sel && sel.value !== code) sel.value = code;
  try { localStorage.setItem(CUR_KEY, code); } catch (e) {}
  update();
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

/* ——— 3) حالة الحاسبة ——— */
const state = { type: 'ad', dur: 30, level: 'standard', qty: 1, addons: [] };
let quoteRef = 'Q-' + String(Math.floor(1000 + Math.random() * 9000));

function selectedAddons() {
  return Array.prototype.slice.call(document.querySelectorAll('input[name="addon"]:checked')).map(function (input) {
    return {
      id: input.value,
      price: parseFloat(input.getAttribute('data-price')) || 0,
      per: input.getAttribute('data-per'),
      days: parseInt(input.getAttribute('data-days'), 10) || 0,
      label: (input.parentElement.querySelector('b') || {}).textContent || input.value,
    };
  });
}

function compute() {
  const p = PRICING;
  const unit = p.base[state.type] * p.dur[state.dur] * p.level[state.level];
  const lines = [];
  lines.push({ label: p.typeName[state.type] + ' × ' + state.qty, amount: unit * state.qty });

  let subtotal = unit * state.qty;
  let days = p.baseDays[state.type];

  state.addons.forEach(function (a) {
    if (a.per === 'rush') return;
    const amount = a.per === 'video' ? a.price * state.qty : a.price;
    subtotal += amount;
    days += a.days;
    lines.push({ label: a.label + (a.per === 'video' && state.qty > 1 ? ' × ' + state.qty : ''), amount: amount });
  });

  let discountRate = 0;
  p.discounts.forEach(function (d) { if (state.qty >= d.min) discountRate = Math.max(discountRate, d.rate); });
  const discount = subtotal * discountRate;

  const rush = state.addons.some(function (a) { return a.per === 'rush'; });
  const rushAmount = rush ? (subtotal - discount) * p.rushRate : 0;
  const total = subtotal - discount + rushAmount;

  if (rush) days = p.rushDays;

  return {
    lines: lines,
    subtotal: subtotal,
    discountRate: discountRate,
    discount: discount,
    rush: rush,
    rushAmount: rushAmount,
    total: total,
    perVideo: total / state.qty,
    days: days,
    unit: unit,
  };
}

/* ——— 4) رسم الملخص ——— */
function renderSummary() {
  const r = compute();
  const linesEl = document.getElementById('sum-lines');
  const totalEl = document.getElementById('sum-total');
  const perEl = document.getElementById('sum-per');
  const daysEl = document.getElementById('sum-days');
  const warnEl = document.getElementById('sum-warn');
  const refEl = document.getElementById('sum-ref');
  if (!linesEl) return;

  let html = r.lines.map(function (l) {
    return '<div><dt>' + l.label + '</dt><dd>' + money(l.amount) + '</dd></div>';
  }).join('');

  html += '<div class="is-sub"><dt>الإجمالي الفرعي</dt><dd>' + money(r.subtotal) + '</dd></div>';

  if (r.discountRate > 0) {
    html += '<div class="is-disc"><dt>خصم الكمية (' + Math.round(r.discountRate * 100) + '%)</dt><dd>−' + money(r.discount) + '</dd></div>';
  }
  if (r.rush) {
    html += '<div><dt>تسليم مستعجل (' + Math.round(PRICING.rushRate * 100) + '%)</dt><dd>' + money(r.rushAmount) + '</dd></div>';
  }

  linesEl.innerHTML = html;
  if (totalEl) totalEl.textContent = money(r.total);
  if (perEl) perEl.textContent = state.qty > 1 ? 'لكل فيديو: ' + money(r.perVideo) : 'فيديو واحد';
  if (daysEl) daysEl.textContent = r.days + ' أيام';
  if (refEl) refEl.textContent = quoteRef;

  if (warnEl) {
    const longFilm = (state.type === 'film' || state.type === 'motion') && r.rush;
    warnEl.hidden = !longFilm;
    if (longFilm) warnEl.textContent = 'التسليم في 48 ساعة غير واقعي لهذا النوع. سنجعله 72 ساعة على الأقل في العرض المكتوب.';
  }

  const qtyNote = document.getElementById('qty-note');
  if (qtyNote) {
    qtyNote.textContent = r.discountRate > 0
      ? 'خصم ' + Math.round(r.discountRate * 100) + '% مطبّق على الإجمالي الفرعي.'
      : 'خصم 8% من ثلاثة فيديوهات، و15% من ستة.';
  }

  const sumField = document.getElementById('r-summary');
  if (sumField) sumField.value = quoteText();

  return r;
}

function quoteText() {
  const r = compute();
  const rows = r.lines.map(function (l) { return '• ' + l.label + ': ' + money(l.amount); });
  rows.push('• الإجمالي الفرعي: ' + money(r.subtotal));
  if (r.discountRate > 0) rows.push('• خصم الكمية (' + Math.round(r.discountRate * 100) + '%): −' + money(r.discount));
  if (r.rush) rows.push('• تسليم مستعجل (' + Math.round(PRICING.rushRate * 100) + '%): ' + money(r.rushAmount));
  rows.push('الإجمالي: ' + money(r.total) + ' — مدة التسليم: ' + r.days + ' أيام');
  rows.push('مرجع العرض: ' + quoteRef);
  return rows.join('\n');
}

function update() {
  state.addons = selectedAddons();
  renderSummary();
}

function initCalc() {
  const form = document.getElementById('calc');
  if (!form) return;

  document.querySelectorAll('input[name="vtype"]').forEach(function (input) {
    input.addEventListener('change', function () { state.type = input.value; update(); });
  });
  document.querySelectorAll('input[name="vdur"]').forEach(function (input) {
    input.addEventListener('change', function () { state.dur = parseInt(input.value, 10); update(); });
  });
  document.querySelectorAll('input[name="vlevel"]').forEach(function (input) {
    input.addEventListener('change', function () { state.level = input.value; update(); });
  });
  document.querySelectorAll('input[name="addon"]').forEach(function (input) {
    input.addEventListener('change', update);
  });

  const minus = document.getElementById('qty-minus');
  const plus = document.getElementById('qty-plus');
  const out = document.getElementById('qty-val');

  function setQty(n) {
    state.qty = Math.min(PRICING.maxQty, Math.max(1, n));
    if (out) out.textContent = state.qty;
    update();
  }
  if (minus) minus.addEventListener('click', function () { setQty(state.qty - 1); });
  if (plus) plus.addEventListener('click', function () { setQty(state.qty + 1); });

  update();
}

/* ——— 5) نسخ العرض ——— */
function initCopy() {
  const btn = document.getElementById('sum-copy');
  if (!btn) return;
  const original = btn.textContent;

  function flash(text) {
    btn.textContent = text;
    setTimeout(function () { btn.textContent = original; }, 2000);
  }

  btn.addEventListener('click', function () {
    const text = quoteText();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      flash(ok ? 'تم نسخ العرض' : 'النسخ غير متاح — حدّد النص يدويًا');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash('تم نسخ العرض'); }).catch(fallback);
    } else {
      fallback();
    }
  });
}

/* ——— 6) الطلب ——— */
const FORM_ENDPOINT = ''; /* ضع رابط الإرسال هنا ليعمل فعليًا. اتركه فارغًا للعمل محليًا فقط. */

function initRequest() {
  const form = document.getElementById('req-form');
  if (!form) return;
  const done = document.getElementById('form-done');
  const doneTitle = document.getElementById('done-title');
  const doneSub = document.getElementById('done-sub');

  function setErr(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    const field = input ? input.closest('.field') : null;
    if (err) { err.textContent = msg || ''; err.hidden = !msg; }
    if (field) field.classList.toggle('has-err', !!msg);
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function val(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  form.addEventListener('input', function (e) {
    if (e.target.id) {
      const err = document.getElementById('err-' + e.target.id);
      if (err && !err.hidden) setErr(e.target.id, '');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (done) done.hidden = true;
    let ok = true;
    let first = null;

    if (val('r-name').length < 2) { setErr('r-name', 'اكتب الاسم، حرفان على الأقل.'); ok = false; first = first || 'r-name'; } else setErr('r-name', '');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val('r-email'))) { setErr('r-email', 'البريد غير مكتمل. مثال: name@company.com'); ok = false; first = first || 'r-email'; } else setErr('r-email', '');
    const phone = val('r-phone').replace(/[\s()\-.]/g, '');
    const digits = phone.replace(/\D/g, '');
    if (!/^\+?\d{7,15}$/.test(phone) || digits.length < 7) { setErr('r-phone', 'رقم دولي مع كود الدولة: 7 إلى 15 رقمًا.'); ok = false; first = first || 'r-phone'; } else setErr('r-phone', '');

    if (!ok) { if (first) document.getElementById(first).focus(); return; }

    const r = compute();
    function finish() {
      if (doneTitle) doneTitle.textContent = 'تم تسجيل الطلب — المرجع ' + quoteRef;
      if (doneSub) {
        doneSub.textContent = 'الإجمالي المحسوب ' + money(r.total) + ' · التسليم ' + r.days + ' أيام. ' +
          (FORM_ENDPOINT ? 'وصلنا الطلب وسنرسل العرض المكتوب.' : 'هذا نموذج تجريبي، فلم يُرسل الطلب لأي جهة. اربط رابط الإرسال في app.js.');
      }
      if (done) { done.hidden = false; done.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }

    if (!FORM_ENDPOINT) { finish(); return; }

    const data = new FormData(form);
    data.append('quote_summary', quoteText());
    fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) { if (!res.ok) throw new Error('failed'); finish(); })
      .catch(function () {
        if (doneTitle) doneTitle.textContent = 'لم يصل الطلب';
        if (doneSub) doneSub.textContent = 'الإرسال لم يكتمل. راسلنا على quotes@example.com والعرض في النموذج أعلاه.';
        if (done) done.hidden = false;
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initCurrency();
  initCalc();
  initCopy();
  initRequest();
});
