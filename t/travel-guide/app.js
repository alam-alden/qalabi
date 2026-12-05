/* أُفق — قالب مجلة سفر. دليل الوجهات والنشرة هنا. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms للديمو — بدّله بمفتاحك

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const BUDGETS = {
  low:  { label: 'اقتصادية', rank: 1 },
  mid:  { label: 'متوسطة',   rank: 2 },
  high: { label: 'مرتفعة',   rank: 3 },
};

const STYLES = {
  city:   'مدن وتاريخ',
  nature: 'طبيعة ومشي',
  sea:    'بحر وهدوء',
  family: 'مع الأطفال',
};

const DESTINATIONS = [
  {
    name: 'تبليسي', country: 'جورجيا',
    months: [4, 5, 6, 9, 10], budget: 'low', styles: ['city', 'family'],
    days: '4–5 أيام',
    why: 'بلدة قديمة تمشيها في يوم، ومطاعم قريبة، ومواصلات رخيصة بين الحارات.',
  },
  {
    name: 'كابادوكيا', country: 'تركيا',
    months: [4, 5, 6, 9, 10], budget: 'mid', styles: ['nature'],
    days: '3 أيام',
    why: 'وديان ومشي الصبح بدري، والبالون هو السبب اللي بيصحّي الناس قبل الشمس.',
  },
  {
    name: 'مراكش', country: 'المغرب',
    months: [3, 4, 5, 10, 11], budget: 'mid', styles: ['city'],
    days: '4 أيام',
    why: 'سوق وحارات ومطاعم، وأفضل وقت للمشي فيها قبل الظهر وبعد المغرب.',
  },
  {
    name: 'لشبونة', country: 'البرتغال',
    months: [5, 6, 9], budget: 'high', styles: ['city', 'sea'],
    days: '5 أيام',
    why: 'تلال وكورنيش في نفس اليوم، وقهوة على كل ناصية، وترام بيوصل الأحياء القديمة.',
  },
  {
    name: 'كاندي', country: 'سريلانكا',
    months: [12, 1, 2, 3], budget: 'low', styles: ['nature', 'family'],
    days: '6 أيام',
    why: 'شاي وجبال وقطر بطيء، وأرخص من غيرها بكتير لو مشيت بره الفنادق الكبيرة.',
  },
  {
    name: 'البتراء', country: 'الأردن',
    months: [3, 4, 5, 10, 11], budget: 'low', styles: ['city', 'nature'],
    days: '3 أيام',
    why: 'مدينة منحوتة في الصخر، وطريق مشي طويل لازم يبدأ بدري عشان الشمس.',
  },
  {
    name: 'إنترلاكن', country: 'سويسرا',
    months: [6, 7, 8, 9], budget: 'high', styles: ['nature', 'family'],
    days: '5 أيام',
    why: 'بحيرات وجبال، وقطارات بتوصل كل حاجة من غير عربية ولا مواقف.',
  },
  {
    name: 'زنجبار', country: 'تنزانيا',
    months: [6, 7, 8, 9, 10], budget: 'mid', styles: ['sea', 'family'],
    days: '6 أيام',
    why: 'بحر هادي ومدينة قديمة، وأكل بأسعار معقولة، والمشي في المدينة ببلاش.',
  },
  {
    name: 'كيوتو', country: 'اليابان',
    months: [3, 4, 11], budget: 'high', styles: ['city'],
    days: '5 أيام',
    why: 'معابد وجناين، وأفضل وقت للتمشي فيها في الربيع والخريف قبل الزحمة.',
  },
];

const state = { month: 0, budget: 'any', style: 'any' };

const $ = (id) => document.getElementById(id);

/* يجمع الشهور المتتالية في شكل «أبريل–يونيو» */
function monthRanges(months) {
  const sorted = [...months].sort((a, b) => a - b);
  const parts = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i <= sorted.length; i++) {
    const m = sorted[i];
    if (m === prev + 1) { prev = m; continue; }
    parts.push(start === prev ? MONTHS[start - 1] : `${MONTHS[start - 1]}–${MONTHS[prev - 1]}`);
    start = m; prev = m;
  }
  return parts.join('، ');
}

function score(d) {
  let s = 0;
  if (state.month && d.months.includes(state.month)) s += 3;
  if (state.budget !== 'any') {
    const diff = Math.abs(BUDGETS[d.budget].rank - BUDGETS[state.budget].rank);
    if (diff === 0) s += 2;
    else if (diff === 1) s += 1;
  }
  if (state.style !== 'any' && d.styles.includes(state.style)) s += 2;
  return s;
}

function passes(d) {
  if (state.month && !d.months.includes(state.month)) return false;
  if (state.style !== 'any' && !d.styles.includes(state.style)) return false;
  return true;
}

function render() {
  const grid = $('dest-grid');
  const empty = $('finder-empty');
  const list = DESTINATIONS.filter(passes)
    .map((d) => ({ d, s: score(d) }))
    .sort((a, b) => b.s - a.s);

  grid.innerHTML = '';
  const filtered = state.month !== 0 || state.style !== 'any' || state.budget !== 'any';

  if (!list.length) {
    empty.hidden = false;
    $('finder-count').textContent = 'مفيش نتائج بالاختيارات دي.';
    return;
  }
  empty.hidden = true;

  list.forEach((item, i) => {
    const d = item.d;
    const card = document.createElement('article');
    card.className = 'dest' + (i === 0 && filtered ? ' is-top' : '');
    const monthHit = state.month && d.months.includes(state.month);
    const budgetHit = state.budget === d.budget;
    const styleHit = state.style !== 'any' && d.styles.includes(state.style);
    card.innerHTML = `
      ${i === 0 && filtered ? '<span class="dest-badge">الأنسب لاختيارك</span>' : ''}
      <div class="dest-head">
        <h3 class="dest-name">${d.name}</h3>
        <span class="dest-country">${d.country}</span>
      </div>
      <p class="dest-why">${d.why}</p>
      <div class="dest-facts">
        <span class="${monthHit ? 'hit' : ''}">${monthRanges(d.months)}</span>
        <span class="${budgetHit ? 'hit' : ''}">${BUDGETS[d.budget].label}</span>
        <span class="${styleHit ? 'hit' : ''}">${STYLES[d.styles[0]]}</span>
        <span>${d.days}</span>
      </div>`;
    grid.appendChild(card);
  });

  const bits = [];
  if (state.month) bits.push(`في ${MONTHS[state.month - 1]}`);
  if (state.style !== 'any') bits.push(STYLES[state.style]);
  if (state.budget !== 'any') bits.push(`ميزانية ${BUDGETS[state.budget].label}`);
  const noun = list.length >= 3 && list.length <= 10 ? 'وجهات' : 'وجهة';
  $('finder-count').textContent = filtered
    ? `${list.length} ${noun} تناسب اختيارك${bits.length ? ' — ' + bits.join(' · ') : ''}.`
    : `${list.length} ${noun} في الدليل — اختار شهرك أو ميزانيتك عشان نرتّبها.`;
}

function fillMonths() {
  const sel = $('f-month');
  MONTHS.forEach((m, i) => sel.appendChild(new Option(m, String(i + 1))));
}

/* ——— النشرة ——— */
function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
}

async function submitNews(e) {
  e.preventDefault();
  const input = $('n-email');
  const err = $('err-email');
  const status = $('news-status');
  const btn = $('n-submit');
  const email = input.value.trim();

  if (!validEmail(email)) {
    input.setAttribute('aria-invalid', 'true');
    err.textContent = 'اكتب بريد صحيح، مثال name@example.com.';
    err.hidden = false;
    status.hidden = true;
    return;
  }
  input.removeAttribute('aria-invalid');
  err.hidden = true;
  btn.disabled = true;
  btn.textContent = 'بنسجّل…';

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: FORM_KEY,
        subject: `اشتراك في نشرة أُفق — ${email}`,
        from_name: 'أُفق — نشرة',
        email,
        source: 'صفحة المجلة',
      }),
    });
    const data = await res.json();
    if (!res.ok || data.success === false) throw new Error('failed');
    status.hidden = false;
    status.classList.remove('is-error');
    status.textContent = 'تم الاشتراك. أول رسالة توصلك الخميس الجاي.';
    e.target.reset();
  } catch (err2) {
    status.hidden = false;
    status.classList.add('is-error');
    status.textContent = 'مش قادرين نسجّل بريدك دلوقتي. جرّب تاني، أو ابعتلنا على hello@example.com.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'اشترك';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  fillMonths();

  $('f-month').addEventListener('change', (e) => { state.month = Number(e.target.value); render(); });
  $('f-budget').addEventListener('change', (e) => { state.budget = e.target.value; render(); });
  $('f-style').addEventListener('change', (e) => { state.style = e.target.value; render(); });
  $('f-reset').addEventListener('click', () => {
    state.month = 0; state.budget = 'any'; state.style = 'any';
    $('f-month').value = '0';
    $('f-budget').value = 'any';
    $('f-style').value = 'any';
    render();
  });

  $('news-form').addEventListener('submit', submitNews);
  $('n-email').addEventListener('input', () => { $('err-email').hidden = true; });

  render();
});
