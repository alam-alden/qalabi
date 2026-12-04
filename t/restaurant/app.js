/* بيانات تجريبية: بدّلها بقائمة مطعمك. price اختياري: سيبه null لو مش عايز تعرض سعر. */
const CATS = ['مشويات', 'أطباق رئيسية', 'مقبلات', 'حلويات', 'مشروبات'];
const MENU = [
  ['مشويات', 'كباب مشكل', 'أسياخ لحم مشوية على الفحم مع أرز وسلطة.', [], null],
  ['مشويات', 'فراخ مشوية', 'نصف فرخة متبّلة تتقدم مع صوص ثوم.', [], null],
  ['أطباق رئيسية', 'ملوخية بالفراخ', 'ملوخية خضراء مع أرز أبيض وقطعة فراخ.', [], null],
  ['أطباق رئيسية', 'طاجن خضار', 'خضار موسمي في الفرن، طبق نباتي.', ['نباتي'], null],
  ['أطباق رئيسية', 'كشري', 'أرز ومكرونة وعدس وصلصة وتقلية بصل.', ['نباتي'], null],
  ['مقبلات', 'سلطة خضراء', 'خضار طازج بصوص ليمون.', ['نباتي'], null],
  ['مقبلات', 'حمص بالطحينة', 'حمص كريمي مع زيت زيتون.', ['نباتي'], null],
  ['مقبلات', 'بابا غنوج', 'باذنجان مشوي مع طحينة.', ['نباتي'], null],
  ['حلويات', 'أم علي', 'حلوى ساخنة بالحليب والمكسرات.', [], null],
  ['حلويات', 'مهلبية', 'حلوى باردة بالحليب وماء الورد.', [], null],
  ['مشروبات', 'عصير ليمون بالنعناع', 'عصير منعش.', ['نباتي'], null],
  ['مشروبات', 'شاي بالنعناع', 'شاي ساخن.', ['نباتي'], null]
];
/* 0=الأحد ... 6=السبت. [من, إلى]، لو إلى أقل من من يبقى بعد منتصف الليل */
const HOURS = {0: [12, 24], 1: [12, 24], 2: [12, 24], 3: [12, 24], 4: [12, 25], 5: [13, 25], 6: [12, 25]};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const $ = id => document.getElementById(id);
const norm = s => (s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
const hh = h => { h = h % 24; const p = h >= 12 ? 'م' : 'ص'; const x = h % 12 || 12; return x + ' ' + p; };

function renderWeek() {
  const now = new Date(), d = now.getDay(), t = now.getHours() + now.getMinutes() / 60;
  $('week').innerHTML = DAYS.map((n, i) => '<li' + (i === d ? ' class="today"' : '') + '><span>' + n + '</span><span>' + hh(HOURS[i][0]) + ' - ' + hh(HOURS[i][1]) + '</span></li>').join('');
  const prev = HOURS[(d + 6) % 7], today = HOURS[d];
  const openToday = t >= today[0] && t < Math.min(today[1], 24);
  const openFromYesterday = prev[1] > 24 && t < prev[1] - 24;
  const open = openToday || openFromYesterday;
  const el = $('openNow');
  el.textContent = open ? 'مفتوح دلوقتي' : 'مقفول دلوقتي';
  el.className = 'open ' + (open ? 'yes' : 'no');
  if (open) { const end = openFromYesterday ? prev[1] : today[1]; $('openTxt').textContent = 'بنقفل الساعة ' + hh(end) + '.'; return; }
  $('openTxt').textContent = t < today[0] ? 'بنفتح النهارده الساعة ' + hh(today[0]) + '.' : 'بنفتح بكره الساعة ' + hh(HOURS[(d + 1) % 7][0]) + '.';
}
let cur = 'الكل';
function renderMenu() {
  $('catChips').innerHTML = ['الكل'].concat(CATS).map(s => '<button type="button" class="chip" aria-pressed="' + (s === cur) + '" data-s="' + s + '">' + s + '</button>').join('');
  const q = norm($('q').value.trim());
  const items = MENU.filter(x => (cur === 'الكل' || x[0] === cur) && (!q || norm(x[1] + ' ' + x[2]).indexOf(q) >= 0));
  $('menuGrid').innerHTML = items.length ? items.map(x => '<div class="card dish"><span class="meta"><span class="tag">' + x[0] + '</span>' + x[3].map(v => '<span class="tag">' + v + '</span>').join('') + '</span><h3>' + x[1] + '</h3><p>' + x[2] + '</p>' + (x[4] != null ? '<span class="pr">' + x[4] + '</span>' : '') + '</div>').join('') : '<p class="empty">مفيش طبق بالاسم ده. جرّب كلمة تانية أو قسم تاني.</p>';
}
function fillForm() {
  $('fDay').innerHTML = DAYS.map(n => '<option>' + n + '</option>').join('');
  const times = []; for (let h = 12; h <= 23; h++) { times.push(hh(h)); times.push(hh(h) .replace(' ', ':30 ')); }
  $('fTime').innerHTML = times.map(x => '<option>' + x + '</option>').join('');
  let n = ''; for (let i = 1; i <= 10; i++) n += '<option>' + i + '</option>'; $('fN').innerHTML = n + '<option>أكتر من 10</option>';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.chip'); if (b) { cur = b.dataset.s; renderMenu(); } });
$('q').addEventListener('input', renderMenu);
$('reqForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('fName').value.trim(), c = $('fContact').value.trim(), out = $('reqOut');
  out.hidden = false;
  if (!n || !c) { out.textContent = 'اكتب الاسم ووسيلة التواصل الأول.'; return; }
  const note = $('fNote').value.trim();
  out.textContent = 'طلب حجز طاولة\nاليوم: ' + $('fDay').value + '\nالوقت: ' + $('fTime').value + '\nعدد الأفراد: ' + $('fN').value + '\nالاسم: ' + n + '\nالتواصل: ' + c + (note ? '\nملاحظة: ' + note : '') + '\n\nانسخ الرسالة دي وابعتها للمطعم. الحجز مش مؤكد غير بعد ردهم.';
});
renderWeek(); renderMenu(); fillForm(); setInterval(renderWeek, 60000);
