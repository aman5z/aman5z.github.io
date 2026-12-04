/**
 * Code.gs
 * -------
 * Google Apps Script "Web App" that receives visit pings from
 * visitor-tracker.js and appends one row per visit to a Google Sheet
 * (IP, location, ISP, device, browser, OS, screen, timezone, page, etc.).
 *
 * Setup: see README.md in this folder for full step-by-step instructions.
 */

var SHEET_NAME = 'Portfolio Visitors';
var HEADERS = [
  'Server Time', 'Client Time', 'Timezone', 'Visitor ID', 'IP', 'City', 'Region',
  'Country', 'Postal', 'Latitude', 'Longitude', 'ISP / Org', 'ASN', 'Site',
  'Page', 'Referrer', 'Device Type', 'Browser', 'OS', 'Platform', 'Language',
  'Screen', 'Viewport', 'Touch', 'Connection', 'User Agent'
];

function doGet(e) {
  var p = (e && e.parameter) || {};
  var sheet = getOrCreateSheet_();

  sheet.appendRow([
    new Date(),
    p.localTime, p.timezone, p.visitorId, p.ip, p.city, p.region,
    p.country, p.postal, p.latitude, p.longitude, p.isp, p.asn, p.site,
    p.page, p.referrer, p.deviceType, p.browser, p.os, p.platform, p.language,
    p.screen, p.viewport, p.touch, p.connection, p.userAgent
  ].map(safeCell_));

  // The request is sent as an <img> beacon, so the response body is never
  // read by the browser — a simple text response is enough.
  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

// Prefix values starting with = + - @ so Sheets never evaluates them as formulas.
function safeCell_(value) {
  var s = value == null ? '' : String(value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}


function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
