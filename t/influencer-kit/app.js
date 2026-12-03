/* ليان — ملف إعلامي لصانعة محتوى.
   الأسعار والعملات والنموذج هنا. لا يوجد أي طلب خارجي في هذا الملف. */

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
const CUR_KEY = 'layan.currency';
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

/* ——— 2) اختيار الباقة من قائمة الأسعار ——— */
function initRatePick() {
  const select = document.getElementById('b-type');
  if (!select) return;
  document.querySelectorAll('.rate-pick').forEach(function (btn) {
    btn.addEventListener('click', function () {
      select.value = btn.getAttribute('data-campaign');
      select.dispatchEvent(new Event('change', { bubbles: true }));
      const form = document.getElementById('book-form');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const brand = document.getElementById('b-brand');
      if (brand) setTimeout(function () { brand.focus({ preventScroll: true }); }, 420);
    });
  });
}

/* ——— 3) نموذج الحجز ——— */
const FORM_ENDPOINT = ''; /* ضع رابط الإرسال هنا ليعمل فعليًا. اتركه فارغًا للعمل محليًا فقط. */

function initBooking() {
  const form = document.getElementById('book-form');
  if (!form) return;
  const done = document.getElementById('form-done');
  const doneTitle = document.getElementById('done-title');
  const doneSub = document.getElementById('done-sub');
  const submit = form.querySelector('.form-submit');

  const typeLabels = {
    post: 'منشور واحد',
    reel: 'مقطع قصير واحد',
    bundle: 'حزمة ثلاثة مقاطع',
    feature: 'ظهور داخل فيديو',
    other: 'حملة أخرى',
  };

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
  form.addEventListener('change', function (e) {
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
    const mark = function (id) { ok = false; first = first || id; };

    if (val('b-brand').length < 2) { setErr('b-brand', 'اكتب اسم العلامة أو المنتج.'); mark('b-brand'); } else setErr('b-brand', '');
    if (val('b-name').length < 2) { setErr('b-name', 'اكتب اسم الشخص المسؤول.'); mark('b-name'); } else setErr('b-name', '');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val('b-email'))) { setErr('b-email', 'البريد غير مكتمل. مثال: name@brand.com'); mark('b-email'); } else setErr('b-email', '');

    const phone = val('b-phone').replace(/[\s()\-.]/g, '');
    const digits = phone.replace(/\D/g, '');
    if (!/^\+?\d{7,15}$/.test(phone) || digits.length < 7) { setErr('b-phone', 'رقم دولي مع كود الدولة: 7 إلى 15 رقمًا.'); mark('b-phone'); } else setErr('b-phone', '');

    if (!val('b-type')) { setErr('b-type', 'اختر نوع الحملة.'); mark('b-type'); } else setErr('b-type', '');

    const dateVal = val('b-date');
    if (!dateVal) { setErr('b-date', 'حدّد تاريخ الإطلاق المطلوب.'); mark('b-date'); }
    else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const picked = new Date(dateVal + 'T00:00:00');
      if (isNaN(picked.getTime()) || picked < today) { setErr('b-date', 'التاريخ في الماضي. اختر تاريخًا قادمًا.'); mark('b-date'); }
      else setErr('b-date', '');
    }

    if (val('b-msg').length < 15) { setErr('b-msg', 'اكتب سطرين عن المنتج والجمهور.'); mark('b-msg'); } else setErr('b-msg', '');

    if (!ok) { if (first) document.getElementById(first).focus(); return; }

    const ref = 'LY-' + String(Math.floor(1000 + Math.random() * 9000));
    const summary = 'الحملة: ' + (typeLabels[val('b-type')] || 'حملة') + ' · الإطلاق: ' + val('b-date');

    function finish() {
      if (doneTitle) doneTitle.textContent = 'تم تسجيل الطلب — المرجع ' + ref;
      if (doneSub) {
        doneSub.textContent = summary + '. ' + (FORM_ENDPOINT
          ? 'وصلني الطلب وسأرد خلال يوم عمل.'
          : 'هذا نموذج تجريبي، فلم يُرسل الطلب لأي جهة. اربط رابط الإرسال في app.js ليصل فعليًا.');
      }
      if (done) { done.hidden = false; done.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      form.reset();
    }

    if (!FORM_ENDPOINT) { finish(); return; }

    const data = new FormData(form);
    data.append('reference', ref);
    if (submit) { submit.disabled = true; submit.textContent = 'جارٍ الإرسال…'; }
    fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('failed'); finish(); })
      .catch(function () {
        if (doneTitle) doneTitle.textContent = 'لم يصل الطلب';
        if (doneSub) doneSub.textContent = 'الإرسال لم يكتمل. راسليني على layan@example.com وسنكمل من هناك.';
        if (done) done.hidden = false;
      })
      .finally(function () {
        if (submit) { submit.disabled = false; submit.textContent = 'أرسل الطلب'; }
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initCurrency();
  initRatePick();
  initBooking();
});
