/* رحلة — قالب مكتب سفريات. كل المنطق هنا: فلترة الباقات، كارت البحث، وتعبئة الفورم. */

const FORM_KEY = '5540ae43-bff3-4137-b36d-840a585f30c6'; // مفتاح Web3Forms — بدّله بمفتاحك

const CURRENCY = '$'; // غيّر العملة من هنا حسب سوقك

const PACKAGES = [
  {
    id: 'dubai', title: 'دبي', type: 'city', typeLabel: 'مدن', days: '4 أيام / 3 ليالٍ', price: 650, img: 'img/dubai.jpg',
    blurb: 'فندق وسط المدينة، استقبال في المطار، جولة في الأبراج والمرسى بقارب تقليدي، ووقت حر للتسوق. المواصلات الداخلية مشمولة.',
    facts: ['فندق وسط المدينة', 'جولة بقارب', 'مواصلات مشمولة'], formLabel: 'دبي — 4 أيام',
  },
  {
    id: 'tbilisi', title: 'تبليسي', type: 'city', typeLabel: 'مدن', days: '5 أيام / 4 ليالٍ', price: 420, img: 'img/tbilisi.jpg',
    blurb: 'بيت قديم في الحي التاريخي، مشي في الأزقة، حمامات كبريتية، ويوم في الجبال. مناسبة للأزواج ومحبي الهدوء.',
    facts: ['الحي القديم', 'يوم جبلي', 'فطار مشمول'], formLabel: 'تبليسي — 5 أيام',
  },
  {
    id: 'phuket', title: 'جزر تايلاند', type: 'sea', typeLabel: 'بحر', days: '6 أيام / 5 ليالٍ', price: 780, img: 'img/phuket.jpg',
    blurb: 'منتجع على الشاطئ، جولة بين الجزر بقارب طويل، غطس خفيف، وغروب على الخليج. مناسبة للعائلات.',
    facts: ['منتجع بحري', 'جولة جزر', 'غطس خفيف'], formLabel: 'جزر تايلاند — 6 أيام',
  },
  {
    id: 'santorini', title: 'سانتوريني', type: 'sea', typeLabel: 'بحر', days: '5 أيام / 4 ليالٍ', price: 890, img: 'img/santorini.jpg',
    blurb: 'إقامة على الجرف بإطلالة على البحر، رحلة قارب عند الغروب، وتذوق نبيذ محلي. أنسب وقت: مايو إلى أكتوبر.',
    facts: ['إطلالة بحرية', 'رحلة غروب', 'تذوق نبيذ'], formLabel: 'سانتوريني — 5 أيام',
  },
  {
    id: 'istanbul', title: 'إسطنبول', type: 'city', typeLabel: 'مدن', days: '5 أيام / 4 ليالٍ', price: 560, img: 'img/istanbul.jpg',
    blurb: 'فندق في تقسيم، استقبال في المطار، وبرنامج 3 أيام: السلطان أحمد، البسفور، والسوق المسقوف.',
    facts: ['فندق وسط البلد', 'جولة البسفور', 'استقبال مطار'], formLabel: 'إسطنبول — 5 أيام',
  },
];

const TYPE_LABEL = { all: 'كل الأنواع', sea: 'بحر', city: 'مدن' };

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
  strong.textContent = `${CURRENCY}${money(p.price)}`;
  const span = document.createElement('span');
  span.textContent = state.people > 1
    ? `للفرد · إجمالي ${CURRENCY}${money(p.price * state.people)} لـ${state.people} أفراد`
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
  if (state.budget < 999999) bits.push(`لحد ${CURRENCY}${money(state.budget)} للفرد`);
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

// الفورم بيتبعت POST عادي على Web3Forms (من غير fetch) عشان يشتغل على أي دومين من غير مشاكل CORS.
// التحقق بيحصل هنا، ولو المدخلات تمام بنسيب المتصفح يبعت الفورم ويرجع تاني على ?sent=1
form.addEventListener('submit', (e) => {
  const name = el('q-name').value.trim();
  const phone = el('q-phone').value.trim();
  const digits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    e.preventDefault();
    setMsg('اكتب اسمك الأول على الأقل.', 'err');
    el('q-name').focus();
    return;
  }
  if (digits.length < 8) {
    e.preventDefault();
    setMsg('رقم الموبايل مش مكتمل. اكتبه بالكامل عشان نقدر نكلمك.', 'err');
    el('q-phone').focus();
    return;
  }
  setMsg('بنبعت طلبك…');
});

// بعد ما Web3Forms يرجّع الزائر على ?sent=1 بنعرض رسالة تأكيد
if (location.search.includes('sent=1')) {
  setMsg('وصلنا طلبك. هنتواصل معاك على نفس الرقم في نفس يوم العمل إن شاء الله.', 'ok');
  const y = form.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top: y, behavior: 'smooth' });
}

render();
