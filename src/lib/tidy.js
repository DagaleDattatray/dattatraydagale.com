// The messy sheet on the Services page. The orders are made up. The clean-up is real and runs each time the site is built.

// Order, date, city, amount. Amounts in quotes are saved as text, so a spreadsheet can't add them up.
const messy = [
  ['1041', '3/11/26', 'mumbai', '₹1,200'],
  ['1042', '03-Nov-2026', 'Mumbai', 850],
  ['1043', '2026-11-04', 'MUMBAI', 'Rs 2,400'],
  ['1043', '04/11/2026', 'Mumbai', 2400],
  ['1044', '5 Nov 26', 'Pune', '1,100/-'],
  ['1045', '06/11/26', 'pune', ''],
  ['1046', '07.11.2026', 'Thane', 975],
  ['1047', '8/11/26', 'Bombay', '₹1,650'],
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const otherNames = { bombay: 'mumbai' };

// Day first, as dates are written in India, unless the year comes first.
function readDate(text) {
  let [day, month, year] = text.split(/[^0-9a-z]+/i);
  if (day.length === 4) [day, year] = [year, day];
  return `${Number(day)} ${isNaN(month) ? month : months[month - 1]} ${year.length === 2 ? '20' + year : year}`;
}
function readCity(text) {
  const city = otherNames[text.toLowerCase()] ?? text.toLowerCase();
  return city[0].toUpperCase() + city.slice(1);
}
function readAmount(value) {
  if (typeof value === 'number') return value;
  const digits = value.match(/\d[\d,]*(\.\d+)?/);
  return digits ? Number(digits[0].replace(/,/g, '')) : null; // a gap stays a gap
}

// Two rows count as a repeat only if everything in them matches after the clean-up.
const seen = new Map();
export const rows = messy.map(([order, date, city, amount]) => {
  const raw = { order, date, city, amount }, clean = { order, date: readDate(date), city: readCity(city), amount: readAmount(amount) };
  const key = JSON.stringify(clean), repeat = seen.has(key);
  seen.set(key, (seen.get(key) ?? 0) + 1);
  return { raw, clean, key, repeat };
});
rows.forEach(r => { r.twin = seen.get(r.key) > 1; });

export const cities = [...new Set(rows.map(r => r.clean.city))];
const style = date => date.replace(/[a-z]+/gi, 'name').replace(/\d{4}/g, 'year').replace(/\d+/g, 'n');
export const found = {
  dates: new Set(rows.map(r => style(r.raw.date))).size,
  spellings: new Set(rows.filter(r => r.clean.city === cities[0]).map(r => r.raw.city)).size,
  texts: rows.filter(r => r.raw.amount && typeof r.raw.amount === 'string').length,
  repeats: rows.filter(r => r.repeat).length,
  gaps: rows.filter(r => r.clean.amount === null).length,
};

// The sheet after each step: 1 fixes the dates, 2 the cities, 3 the amounts, and 4 takes out the repeat.
export const sheetAt = step => rows.filter(r => step < 4 || !r.repeat).map(({ raw, clean }) => [raw.order, (step < 1 ? raw : clean).date, (step < 2 ? raw : clean).city, (step < 3 ? raw : clean).amount]);
// Adds up like SUM and SUMIF: skips text and doesn't mind capital letters.
export const total = (sheet, city) => sheet.filter(r => typeof r[3] === 'number' && (!city || r[2].toLowerCase() === city.toLowerCase())).reduce((sum, r) => sum + r[3], 0);
