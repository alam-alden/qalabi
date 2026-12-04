/* بيانات تجريبية: بدّلها ببيانات عيادتك */
const SPECS = ["شركات", "أسرة", "عقارات", "عقود"];
const SERVICES = [["شركات", "تأسيس وتسجيل الشركات", "مراجعة الأوراق وخطوات التأسيس."], ["شركات", "مراجعة العقود التجارية", "قراءة العقد وملاحظات مكتوبة."], ["أسرة", "استشارات الأحوال الشخصية", "شرح الإجراءات والمستندات المطلوبة."], ["عقارات", "مراجعة عقود البيع والإيجار", "فحص بنود العقد قبل التوقيع."], ["عقارات", "متابعة إجراءات التسجيل", "متابعة الأوراق المطلوبة."], ["عقود", "صياغة عقد", "عقد مكتوب حسب اتفاقك."]];
const DOCTORS = [["أ. اسم تجريبي ١", "شركات"], ["أ. اسم تجريبي ٢", "أسرة"], ["أ. اسم تجريبي ٣", "عقارات"]];
/* 0=الأحد ... 6=السبت. [من, إلى] بالساعات، null = مغلق */
const HOURS = {0: [10, 18], 1: [10, 18], 2: [10, 18], 3: [10, 18], 4: [10, 15], 5: null, 6: null};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const $ = id => document.getElementById(id);
const hh = h => { const p = h >= 12 ? 'م' : 'ص'; const x = h % 12 || 12; return x + ' ' + p; };

function renderWeek() {
  const now = new Date(), d = now.getDay();
  $('week').innerHTML = DAYS.map((n, i) => '<li' + (i === d ? ' class="today"' : '') + '><span>' + n + '</span><span>' + (HOURS[i] ? hh(HOURS[i][0]) + ' - ' + hh(HOURS[i][1]) : 'إجازة') + '</span></li>').join('');
  const t = now.getHours() + now.getMinutes() / 60, today = HOURS[d];
  const open = today && t >= today[0] && t < today[1];
  const el = $('openNow');
  el.textContent = open ? 'المكتب مفتوح دلوقتي' : 'المكتب مقفول دلوقتي';
  el.className = 'open ' + (open ? 'yes' : 'no');
  if (open) { $('openTxt').textContent = 'بنقفل الساعة ' + hh(today[1]) + ' النهارده.'; return; }
  for (let k = 0; k < 8; k++) {
    const j = (d + k) % 7, h = HOURS[j];
    if (h && (k > 0 || t < h[0])) { $('openTxt').textContent = 'بنفتح ' + (k === 0 ? 'النهارده' : k === 1 ? 'بكره' : 'يوم ' + DAYS[j]) + ' الساعة ' + hh(h[0]) + '.'; return; }
  }
}
let cur = 'الكل';
function renderServices() {
  $('specChips').innerHTML = ['الكل'].concat(SPECS).map(s => '<button type="button" class="chip" aria-pressed="' + (s === cur) + '" data-s="' + s + '">' + s + '</button>').join('');
  $('svcGrid').innerHTML = SERVICES.filter(x => cur === 'الكل' || x[0] === cur).map(x => '<div class="card"><span class="tag">' + x[0] + '</span><h3>' + x[1] + '</h3><p>' + x[2] + '</p></div>').join('');
}
function renderDocs() {
  $('docGrid').innerHTML = DOCTORS.map(d => '<div class="card doc"><div class="av" aria-hidden="true">' + d[1].charAt(0) + '</div><h3>' + d[0] + '</h3><p>' + d[1] + '</p></div>').join('');
}
function fillForm() {
  $('fSpec').innerHTML = SPECS.map(s => '<option>' + s + '</option>').join('');
  $('fDay').innerHTML = DAYS.filter((n, i) => HOURS[i]).map(n => '<option>' + n + '</option>').join('');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.chip'); if (b) { cur = b.dataset.s; renderServices(); } });
$('reqForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('fName').value.trim(), c = $('fContact').value.trim();
  const out = $('reqOut');
  if (!n || !c) { out.hidden = false; out.textContent = 'اكتب الاسم ووسيلة التواصل الأول.'; return; }
  const note = $('fNote').value.trim();
  out.hidden = false;
  out.textContent = 'طلب استشارة\nالمجال: ' + $('fSpec').value + '\nاليوم المفضل: ' + $('fDay').value + ' (' + $('fTime').value + ')\nالاسم: ' + n + '\nالتواصل: ' + c + (note ? '\nملاحظة: ' + note : '') + '\n\nانسخ الرسالة دي وابعتها بنفسك. مفيش حاجة اتبعتت من الصفحة، والطلب مش مؤكد غير بعد الرد.';
});
renderWeek(); renderServices(); renderDocs(); fillForm(); setInterval(renderWeek, 60000);
