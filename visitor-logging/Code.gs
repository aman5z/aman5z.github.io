/**
 * Code.gs
 * -------
 * Google Apps Script "Web App" that receives visit pings from
 * visitor-tracker.js and keeps ONE row per visitor in a Google Sheet.
 * Repeat visits update "Last Visit", "Visit Count", IP, location and page.
 *
 * Columns: Timestamp | Last Visit | IP | City | Region | Country |
 *          Visit Count | Visitor ID | Page | Referrer | User Agent
 *
 * Every visit is also appended to a "Page Views" tab (one row per page view),
 * so the full history of pages each visitor opened is kept.
 *
 * Setup: see README.md in this folder for full step-by-step instructions.
 */

// Tab to write to. If it doesn't exist, the first tab of the spreadsheet is used.
var SHEET_NAME = 'Portfolio Visitors';
var HEADERS = [
  'Timestamp', 'Last Visit', 'IP', 'City', 'Region', 'Country',
  'Visit Count', 'Visitor ID', 'Page', 'Referrer', 'User Agent'
];
var LOG_SHEET_NAME = 'Page Views';
var LOG_HEADERS = [
  'Timestamp', 'IP', 'City', 'Region', 'Country', 'Visitor ID', 'Page',
  'Referrer', 'User Agent'
];
var COL = { FIRST: 1, LAST: 2, IP: 3, COUNT: 7, ID: 8, PAGE: 9, UA: 11 };

function doGet(e) {
  var p = (e && e.parameter) || {};
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_();
    var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss');
    var id = p.visitorId || 'anon';
    var row = findRow_(sheet, id);

    if (row) {
      var count = Number(sheet.getRange(row, COL.COUNT).getValue()) || 0;
      sheet.getRange(row, COL.LAST).setValue(now);
      sheet.getRange(row, COL.COUNT).setValue(count + 1);
      // Refresh location, page and IP; keep the original referrer.
      if (p.city || p.region || p.country) {
        sheet.getRange(row, 4, 1, 3).setValues([[safeCell_(p.city), safeCell_(p.region), safeCell_(p.country)]]);
      }
      sheet.getRange(row, COL.PAGE).setValue(safeCell_(p.page));
      sheet.getRange(row, COL.UA).setValue(safeCell_(p.userAgent));
      if (p.ip) sheet.getRange(row, COL.IP).setValue(safeCell_(p.ip));
    } else {
      sheet.appendRow([
        now, now, p.ip, p.city, p.region, p.country, 1, id, p.page, p.referrer, p.userAgent
      ].map(safeCell_));
    }

    getLogSheet_().appendRow([
      now, p.ip, p.city, p.region, p.country, id, p.page, p.referrer, p.userAgent
    ].map(safeCell_));
  } finally {
    lock.releaseLock();
  }

  // Sent as an <img> beacon, so the response body is never read.
  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

// Prefix values starting with = + - @ so Sheets never evaluates them as formulas.
function safeCell_(value) {
  var s = value == null ? '' : String(value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function findRow_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var ids = sheet.getRange(2, COL.ID, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) return i + 2;
  }
  return 0;
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getLogSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(LOG_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(LOG_SHEET_NAME);
    sheet.appendRow(LOG_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
