/* إطار — استوديو إنتاج فيديو.
   كل الأرقام والبيانات هنا في مكان واحد. لا يوجد أي طلب خارجي في هذا الملف. */

/* ——— 1) العملات ———
   الأسعار الأساسية بالدولار. لإضافة عملة أخرى، أضف سطرًا:
   CUR: { name: 'اسمها', sym: 'رمزها', rate: 1 }  (rate = كم من العملة يساوي دولارًا واحدًا) */
const CURRENCIES = {
  USD: { name: 'دولار أمريكي', sym: '$',   rate: 1 },
  EUR: { name: 'يورو',        sym: '€',   rate: 0.92 },
  GBP: { name: 'جنيه إسترليني', sym: '£', rate: 0.79 },
  AED: { name: 'درهم إماراتي', sym: 'د.إ', rate: 3.67 },
  SAR: { name: 'ريال سعودي',  sym: 'ر.س', rate: 3.75 },
  QAR: { name: 'ريال قطري',   sym: 'ر.ق', rate: 3.64 },
  KWD: { name: 'دينار كويتي', sym: 'د.ك', rate: 0.31 },
};

const CUR_KEY = 'itar.currency';
let currentCur = 'USD';

function roundPrice(v) {
  if (v >= 10000) return Math.round(v / 100) * 100;
  if (v >= 1000) return Math.round(v / 10) * 10;
  if (v >= 100) return Math.round(v);
  return Math.round(v * 10) / 10;
}

function money(usd, code) {
  const c = CURRENCIES[code] || CURRENCIES.USD;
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

/* ——— 2) تصفية الأعمال ——— */
function initReel() {
  const grid = document.getElementById('reel-grid');
  const chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  const status = document.getElementById('filter-status');
  if (!grid || !chips.length) return;

  const cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  const total = cards.length;
  const counts = { all: total };

  cards.forEach(function (card) {
    const cat = card.getAttribute('data-cat');
    counts[cat] = (counts[cat] || 0) + 1;
  });

  Object.keys(counts).forEach(function (key) {
    const slot = document.querySelector('[data-count="' + key + '"]');
    if (slot) slot.textContent = '(' + counts[key] + ')';
  });

  function apply(filter) {
    let shown = 0;
    cards.forEach(function (card) {
      const match = filter === 'all' || card.getAttribute('data-cat') === filter;
      card.classList.toggle('is-hidden', !match);
      if (match) shown++;
    });
    chips.forEach(function (chip) {
      const on = chip.getAttribute('data-filter') === filter;
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (status) {
      status.textContent = shown === total
        ? 'كل الأعمال معروضة: ' + total
        : shown + ' من ' + total + ' مشاريع معروضة في هذا التصنيف';
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      apply(chip.getAttribute('data-filter'));
    });
  });

  apply('all');
}

/* ——— 3) نموذج عرض السعر ——— */
const FORM_ENDPOINT = ''; /* ضع هنا رابط الإرسال (Formspree أو Web3Forms أو غيرها).
                              اتركه فارغًا ليعمل النموذج محليًا بدون أي طلب خارجي. */

function initQuote() {
  const form = document.getElementById('quote-form');
  if (!form) return;

  const done = document.getElementById('form-done');
  const doneTitle = document.getElementById('done-title');
  const doneSub = document.getElementById('done-sub');
  const submit = form.querySelector('.form-submit');

  const typeLabels = {
    single: 'فيديو واحد — حتى 60 ثانية',
    monthly: 'باقة شهرية — أربعة فيديوهات',
    film: 'فيلم مؤسسي — 2 إلى 4 دقائق',
    motion: 'موشن جرافيك',
    other: 'مشروع آخر',
  };

  function setErr(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    const field = input ? input.closest('.field') : null;
    if (err) {
      err.textContent = msg || '';
      err.hidden = !msg;
    }
    if (field) field.classList.toggle('has-err', !!msg);
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function val(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function validate() {
    let ok = true;
    let firstBad = null;

    if (val('q-name').length < 2) { setErr('q-name', 'اكتب الاسم، حرفان على الأقل.'); ok = false; firstBad = firstBad || 'q-name'; }
    else setErr('q-name', '');

    if (val('q-brand').length < 2) { setErr('q-brand', 'اكتب اسم الجهة أو البراند.'); ok = false; firstBad = firstBad || 'q-brand'; }
    else setErr('q-brand', '');

    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val('q-email'))) { setErr('q-email', 'البريد غير مكتمل. مثال: name@company.com'); ok = false; firstBad = firstBad || 'q-email'; }
    else setErr('q-email', '');

    const phone = val('q-phone').replace(/[\s()\-.]/g, '');
    const digits = phone.replace(/\D/g, '');
    if (!/^\+?\d{7,15}$/.test(phone) || digits.length < 7 || digits.length > 15) {
      setErr('q-phone', 'رقم دولي مع كود الدولة: من 7 إلى 15 رقمًا، ويبدأ بـ + إن أمكن.');
      ok = false; firstBad = firstBad || 'q-phone';
    } else setErr('q-phone', '');

    if (!val('q-type')) { setErr('q-type', 'اختر نوع المشروع من القائمة.'); ok = false; firstBad = firstBad || 'q-type'; }
    else setErr('q-type', '');

    const dateVal = val('q-date');
    if (!dateVal) { setErr('q-date', 'حدّد تاريخ التسليم المطلوب.'); ok = false; firstBad = firstBad || 'q-date'; }
    else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const picked = new Date(dateVal + 'T00:00:00');
      if (isNaN(picked.getTime()) || picked < today) {
        setErr('q-date', 'التاريخ في الماضي. اختر تاريخًا قادمًا.');
        ok = false; firstBad = firstBad || 'q-date';
      } else setErr('q-date', '');
    }

    if (val('q-brief').length < 15) { setErr('q-brief', 'اكتب سطرين على الأقل: ما تبيعه ولمن.'); ok = false; firstBad = firstBad || 'q-brief'; }
    else setErr('q-brief', '');

    if (!ok && firstBad) {
      const el = document.getElementById(firstBad);
      if (el) el.focus();
    }
    return ok;
  }

  form.addEventListener('input', function (e) {
    const id = e.target.id;
    if (id && id.indexOf('q-') === 0) {
      const err = document.getElementById('err-' + id);
      if (err && !err.hidden) setErr(id, '');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (done) done.hidden = true;
    if (!validate()) return;

    const ref = 'ITR-' + String(Math.floor(1000 + Math.random() * 9000));
    const typeLabel = typeLabels[val('q-type')] || 'مشروع';
    const summary = 'الطلب: ' + typeLabel + ' · التسليم المطلوب: ' + val('q-date') + ' · المرجع ' + ref;

    function finish() {
      if (doneTitle) doneTitle.textContent = 'تم تسجيل الطلب — المرجع ' + ref;
      if (doneSub) {
        doneSub.textContent = summary + '. ' + (FORM_ENDPOINT
          ? 'وصلنا الطلب، والرد خلال يوم عمل.'
          : 'هذا نموذج تجريبي، فلم يُرسل الطلب لأي جهة. اربط رابط الإرسال في app.js ليصل فعليًا.');
      }
      if (done) done.hidden = false;
      form.reset();
      if (done) done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (!FORM_ENDPOINT) { finish(); return; }

    const data = new FormData(form);
    data.append('reference', ref);
    if (submit) { submit.disabled = true; submit.textContent = 'جارٍ الإرسال…'; }
    fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('send failed'); finish(); })
      .catch(function () {
        if (doneTitle) doneTitle.textContent = 'لم يصل الطلب';
        if (doneSub) doneSub.textContent = 'الإرسال لم يكتمل. راسلنا على hello@example.com وسنكمل من هناك.';
        if (done) done.hidden = false;
      })
      .finally(function () {
        if (submit) { submit.disabled = false; submit.textContent = 'أرسل الطلب'; }
      });
  });

  /* أزرار الباقات تختار النوع في النموذج */
  document.querySelectorAll('[data-pack]').forEach(function (link) {
    link.addEventListener('click', function () {
      const sel = document.getElementById('q-type');
      if (sel) sel.value = link.getAttribute('data-pack');
    });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initCurrency();
  initReel();
  initQuote();
});
