const $ = id => document.getElementById(id);
const mk = (y, m, d) => { const t = new Date(0); t.setUTCFullYear(y, m, d); t.setUTCHours(0,0,0,0); return t; };
const addMonths = (d, n) => {
  const t = d.getUTCMonth() + n, y = d.getUTCFullYear() + Math.floor(t / 12), m = t % 12;
  return mk(y, m, Math.min(d.getUTCDate(), mk(y, m + 1, 0).getUTCDate()));
};
const between = (a, b) => Math.round((b - a) / 864e5);
const parse = s => { const [y, m, d] = s.split('-').map(Number); return y >= 1000 ? mk(y, m - 1, d) : null; };
const num = n => n.toLocaleString('en-US');
const plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
const long = d => d.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone:'UTC' });

function render() {
  const b = parse($('dob').value), e = parse($('on').value);
  const bad = b && e && b > e;
  $('error').textContent = bad ? 'Choose a date of birth on or before the “Age on” date.' : '';
  if (!b || !e || bad) {
    $('years').textContent = '–';
    $('unit').textContent = 'years';
    $('born').textContent = 'Your age';
    $('rest').textContent = !b ? 'Enter your date of birth.' : !e ? 'Choose an “Age on” date.' : '';
    $('details').hidden = true;
    return;
  }
  let tm = (e.getUTCFullYear() - b.getUTCFullYear()) * 12 + e.getUTCMonth() - b.getUTCMonth();
  if (addMonths(b, tm) > e) tm--;
  const y = Math.floor(tm / 12), days = between(addMonths(b, tm), e), total = between(b, e);
  const prev = addMonths(b, y * 12), next = addMonths(b, (y + 1) * 12), left = between(e, next);

  $('born').textContent = 'Born on a ' + b.toLocaleDateString('en-US', { weekday:'long', timeZone:'UTC' });
  $('years').textContent = y;
  $('unit').textContent = y === 1 ? 'year' : 'years';
  $('rest').textContent = `${plural(tm % 12, 'month')} and ${plural(days, 'day')}`;
  $('next').textContent = y > 0 && +prev === +e
    ? `Happy birthday! The next one is in ${plural(left, 'day')}.`
    : `${plural(left, 'day')} until you turn ${y + 1}, on ${long(next)}.`;
  $('bar').value = between(prev, e) / between(prev, next);
  $('leap').textContent = b.getUTCMonth() === 1 && b.getUTCDate() === 29
    ? 'In non-leap years, your birthday is counted as February 28.' : '';
  $('tm').textContent = num(tm);
  $('tw').textContent = num(Math.floor(total / 7));
  $('td').textContent = num(total);
  $('th').textContent = num(total * 24);
  $('details').hidden = false;
}

const now = new Date(), pad = n => String(n).padStart(2, '0');
$('on').value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
['dob', 'on'].forEach(id => $(id).addEventListener('input', render));
render();
