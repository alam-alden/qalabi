/* مسار — قالب مكتب سفريات. كل المنطق هنا: فلترة الباقات، كارت البحث، وتعبئة الفورم. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms — بدّله بمفتاحك

const PACKAGES = [
  {
    id: 'sharm',
    title: 'شرم الشيخ',
    type: 'sea',
    typeLabel: 'بحر',
    days: '4 أيام / 3 ليالٍ',
    price: 6900,
    img: 'img/hero.jpg',
    blurb: 'فندق 5 نجوم على البحر في خليج نعمة، إفطار مفتوح، وانتقالات من وإلى المطار. يوم سفاري بالعربيات في الصحرا مشمول.',
    facts: ['فندق 5 نجوم', 'إفطار + عشا', 'سفاري مشمولة'],
    formLabel: 'شرم الشيخ — 4 أيام',
  },
  {
    id: 'dahab',
    title: 'دهب',
    type: 'sea',
    typeLabel: 'بحر',
    days: '3 أيام / ليلتان',
    price: 4300,
    img: 'img/dahab.jpg',
    blurb: 'نُزُل على اللاجون مباشرة، والغطس من الشاطئ. رحلة للبلو هول ووادي الجمال اختيارية، ومناسبة للعائلات والشباب.',
    facts: ['على اللاجون', 'غطس من الشاطئ', 'فطار مشمول'],
    formLabel: 'دهب — 3 أيام',
  },
  {
    id: 'siwa',
    title: 'سيوة',
    type: 'desert',
    typeLabel: 'صحراء',
    days: '3 أيام / ليلتان',
    price: 5100,
    img: 'img/siwa.jpg',
    blurb: 'بيت طيني في الواحة، سفاري في الكثبان وقت الغروب، وحمام في عين كليوباترا. رحلة هادية لمحبي المشي والهدوء.',
    facts: ['سفاري غروب', 'بيت طيني', 'مجموعة صغيرة'],
    formLabel: 'سيوة — 3 أيام',
  },
  {
    id: 'luxor',
    title: 'الأقصر وأسوان',
    type: 'history',
    typeLabel: 'آثار',
    days: '5 أيام / 4 ليالٍ',
    price: 9200,
    img: 'img/luxor.jpg',
    blurb: 'مرشد آثار معاك طول الرحلة، زيارة الكرنك ووادي الملوك وأبو سمبل، وإقامة قريبة من المعابد بدل ما تضيّع وقت في المواصلات.',
    facts: ['مرشد آثار', 'تذاكر المعابد', 'قطر داخلي'],
    formLabel: 'الأقصر وأسوان — 5 أيام',
  },
  {
    id: 'istanbul',
    title: 'إسطنبول',
    type: 'abroad',
    typeLabel: 'خارج مصر',
    days: '5 أيام / 4 ليالٍ',
    price: 18500,
    img: 'img/istanbul.jpg',
    blurb: 'فندق في تقسيم، استقبال في المطار، وبرنامج 3 أيام: السلطان أحمد، البسفور، والسوق المسقوف. الفيزا مشمولة في السعر.',
    facts: ['تذاكر طيران', 'فندق وسط البلد', 'فيزا مشمولة'],
    formLabel: 'إسطنبول — 5 أيام',
  },
];

const TYPE_LABEL = { all: 'كل الأنواع', sea: 'بحر', desert: 'صحراء', history: 'آثار', abroad: 'خارج مصر' };

const state = { type: 'all', budget: 999999, people: 2 };

const el = (id) => document.getElementById(id);
const money = (n) => n.toLocaleString('en-US');

function packageCard(p) {
  const card = document.createElement('article');
  card.className = 'package';

  const media = document.createElement('div');
  media.className = 'package-media';
  const img = document.createElement('img');
  img.src = p.img;
  img.alt = p.title;
  img.loading = 'lazy';
  media.appendChild(img);
  const badge = document.createElement('span');
  badge.className = 'package-badge';
  badge.textContent = p.days;
  media.appendChild(badge);
  card.appendChild(media);

  const body = document.createElement('div');
  body.className = 'package-body';

  const top = document.createElement('div');
  top.className = 'package-top';
  const h = document.createElement('h3');
  h.textContent = p.title;
  const type = document.createElement('span');
  type.className = 'package-type';
  type.textContent = p.typeLabel;
  top.append(h, type);
  body.appendChild(top);

  const blurb = document.createElement('p');
  blurb.textContent = p.blurb;
  body.appendChild(blurb);

  const facts = document.createElement('ul');
  facts.className = 'package-facts';
  for (const f of p.facts) {
    const li = document.createElement('li');
    li.textContent = f;
    facts.appendChild(li);
  }
  body.appendChild(facts);

  const foot = document.createElement('div');
  foot.className = 'package-foot';
  const price = document.createElement('div');
  price.className = 'price';
  const strong = document.createElement('strong');
  strong.textContent = `${money(p.price)} ج.م`;
  const span = document.createElement('span');
  span.textContent = state.people > 1
    ? `للفرد · إجمالي ${money(p.price * state.people)} ج.م لـ${state.people} أفراد`
    : 'للفرد';
  price.append(strong, span);

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'btn';
  cta.textContent = 'اطلبها';
  cta.addEventListener('click', () => pickPackage(p));

  foot.append(price, cta);
  body.appendChild(foot);
  card.appendChild(body);
  return card;
}

function render() {
  const grid = el('package-grid');
  grid.textContent = '';
  const list = PACKAGES.filter((p) => (state.type === 'all' || p.type === state.type) && p.price <= state.budget);

  for (const p of list) grid.appendChild(packageCard(p));

  el('empty').hidden = list.length > 0;
  const note = el('result-note');
  const bits = [TYPE_LABEL[state.type]];
  if (state.budget < 999999) bits.push(`لحد ${money(state.budget)} ج.م للفرد`);
  bits.push(`${state.people} ${state.people === 1 ? 'فرد' : 'أفراد'}`);
  note.textContent = list.length
    ? `${list.length} باقة متاحة · ${bits.join(' · ')}`
    : `مفيش نتائج · ${bits.join(' · ')}`;

  for (const chip of document.querySelectorAll('.chip')) {
    chip.classList.toggle('is-on', chip.dataset.type === state.type);
  }
}

function pickPackage(p) {
  const select = el('q-package');
  for (const opt of select.options) {
    if (opt.textContent === p.formLabel) select.value = opt.value || opt.textContent;
  }
  el('request').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => el('q-name').focus({ preventScroll: true }), 500);
}

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    state.type = chip.dataset.type;
    render();
  });
});

el('f-type').addEventListener('change', (e) => {
  state.type = e.target.value;
  render();
});

el('search').addEventListener('submit', (e) => {
  e.preventDefault();
  state.type = el('f-type').value;
  state.people = Number(el('f-people').value);
  state.budget = Number(el('f-budget').value);
  render();
  el('packages').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- الفورم ---------- */

const form = el('quote-form');
const msg = el('form-msg');
const submit = el('q-submit');

function setMsg(text, kind) {
  msg.textContent = text;
  msg.className = `form-msg${kind ? ` ${kind}` : ''}`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = el('q-name').value.trim();
  const phone = el('q-phone').value.trim();
  const digits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    setMsg('اكتب اسمك الأول على الأقل.', 'err');
    el('q-name').focus();
    return;
  }
  if (digits.length < 8) {
    setMsg('رقم الموبايل مش مكتمل. اكتبه بالكامل عشان نقدر نكلمك.', 'err');
    el('q-phone').focus();
    return;
  }

  submit.disabled = true;
  setMsg('بنبعت طلبك…');

  const fd = new FormData();
  fd.append('access_key', FORM_KEY);
  fd.append('subject', 'قالبي — ديمو مكتب سفريات: طلب عرض سعر');
  fd.append('from_name', 'قالبي — ديمو مسار');
  fd.append('name', name);
  fd.append('phone', phone);
  fd.append('package', el('q-package').value || 'لم يُحدد');
  fd.append('dates', el('q-date').value.trim() || 'لم يُحدد');
  fd.append('travelers', el('q-people').value);
  fd.append('notes', el('q-notes').value.trim() || '—');

  try {
    // FormData عشان الطلب يبقى simple request من غير preflight
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) {
      setMsg('وصلنا طلبك. هنتواصل معاك على نفس الرقم في نفس يوم العمل إن شاء الله.', 'ok');
      form.reset();
    } else {
      throw new Error(data.message || 'فشل الإرسال');
    }
  } catch (err) {
    setMsg('مقدرناش نبعت الطلب دلوقتي. جرّب تاني، أو كلّمنا على 0100 000 0000.', 'err');
    console.error(err);
  } finally {
    submit.disabled = false;
  }
});

render();
