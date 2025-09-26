// nifty_options_2025_generated.js
// Generated NIFTY options for weekly and monthly expiries in 2025, strikes 20000-30000 (every 50 points)
// Use this Node.js script to generate the full data with holidays considered.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const NSE_HOLIDAYS_2025 = new Set([
  "2025-02-26", // Mahashivratri
  "2025-03-14", // Holi
  "2025-03-31", // Id-Ul-Fitr (Ramadan Eid)
  "2025-04-10", // Shri Mahavir Jayanti
  "2025-04-14", // Dr. Baba Saheb Ambedkar Jayanti
  "2025-04-18", // Good Friday
  "2025-05-01", // Maharashtra Day
  "2025-08-15", // Independence Day / Parsi New Year
  "2025-08-27", // Shri Ganesh Chaturthi
  "2025-10-02", // Mahatma Gandhi Jayanti/Dussehra
  "2025-10-21", // Diwali Laxmi Pujan
  "2025-10-22", // Balipratipada
  "2025-11-05", // Prakash Gurpurb Sri Guru Nanak Dev
  "2025-12-25", // Christmas
]);

function isHoliday(date) {
  return NSE_HOLIDAYS_2025.has(date.toISOString().slice(0, 10));
}

function previousWeekday(date) {
  while (isHoliday(date) || date.getDay() > 5 || date.getDay() === 0) { // 1=Mon, 5=Fri, 0=Sun
    date.setDate(date.getDate() - 1);
  }
  return date;
}

function getExpiryDates() {
  const today = new Date();
  today.setFullYear(2025, 7, 1); // Start from Jan 1, 2025
  const end = new Date(2025, 11, 31); // Dec 31, 2025
  const expiryDates = new Set();
  // Weekly: every Tuesday
  let d = new Date(today);
  while (d <= end) {
    if (d.getDay() === 2) { // Tuesday
      const expiry = previousWeekday(new Date(d));
      expiryDates.add(expiry.toISOString().slice(0, 10));
    }
    d.setDate(d.getDate() + 1);
  }
  // Monthly: last Tuesday of each month
  for (let month = 0; month < 12; month++) {
    const year = 2025;
    let lastDay = new Date(year, month + 1, 0); // Last day of month
    while (lastDay.getDay() !== 2) { // Tuesday
      lastDay.setDate(lastDay.getDate() - 1);
    }
    const expiry = previousWeekday(new Date(lastDay));
    expiryDates.add(expiry.toISOString().slice(0, 10));
  }
  return Array.from(expiryDates).sort();
}

function generateSql(expiry) {
  const expiryDate = new Date(expiry);
  const expiryStr = expiry;
  const expiryLabel = expiryDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).replace(/ /g, ' ');
  const sql = [];
  for (let strike = 22000; strike <= 27000; strike += 50) {
    for (const optType of ['CE', 'PE']) {
      const title = `NIFTY ${expiryLabel} ${strike} ${optType === 'CE' ? 'Call' : 'Put'}`;
      const idStr = `NIFTY${expiryDate.getFullYear().toString().slice(2)}${String(expiryDate.getMonth()+1).padStart(2,'0')}${String(expiryDate.getDate()).padStart(2,'0')}${strike}${optType}`;
      const searchId = `nifty-${expiryLabel.toLowerCase().replace(/ /g, '-')}-${strike}-${optType === 'CE' ? 'call' : 'put'}`;
      const internalContractId = idStr;
      sql.push(
        `INSERT INTO nifty_options (underlying_asset_type, option_type, title, bse_scrip_code, sub_entity_type, underlying_search_id, lot_qty, exchange, entity_type, underlying_scrip_code, id, search_id, symbol, fo_enabled, analytics_label, company_short_name, nse_scrip_code, internal_contract_id, isin, scheme_code, token, expiry) VALUES ('INDEX', '${optType}', '${title}', NULL, NULL, 'nifty', 75, 'NSE', 'Option', 'NIFTY', '${idStr}', '${searchId}', 'NIFTY', NULL, 'EXACT_QUERO', NULL, NULL, '${internalContractId}', NULL, NULL, NULL, '${expiryStr}');`
      );
    }
  }
  return sql;
}

function main() {
  const expiryDates = getExpiryDates();
  const outPath = path.join(__dirname, 'nifty_options_2025.sql');
  const outStream = fs.createWriteStream(outPath);
  expiryDates.forEach(expiry => {
    generateSql(expiry).forEach(line => {
      outStream.write(line + '\n');
    });
  });
  outStream.end();
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
if (process.argv[1] === __filename) {
  main();
}
