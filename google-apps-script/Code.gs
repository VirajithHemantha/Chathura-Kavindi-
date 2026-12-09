/**
 * Chathura & Kavindi – RSVP and Wishes receiver
 *
 * Paste this whole file into Extensions → Apps Script of the spreadsheet,
 * then Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * and copy the Web app URL (ends in /exec) into SCRIPT_URL in src/App.tsx.
 */

const SPREADSHEET_ID = "1Q4r96FIfkuxI3p_j3YNlt7cu1rS83-RL1Mdanooz67k";
const TIME_ZONE = "Asia/Colombo";

const SHEETS = {
  rsvp: {
    name: "RSVP",
    headers: ["Timestamp", "Name", "Guests", "Attending", "Dietary Notes", "Invited As"],
  },
  wish: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Message", "Invited As"],
  },
};

function doGet(e) {
  return handleRequest_(e);
}

function doPost(e) {
  return handleRequest_(e);
}

function handleRequest_(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const params = (e && e.parameter) || {};
    const config = SHEETS[params.formName];
    if (!config) {
      return json_({ result: "error", message: "Unknown formName" });
    }

    const sheet = getSheet_(config);
    const timestamp = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm:ss");

    const row = config.headers.map(function (header) {
      if (header === "Timestamp") return timestamp;
      if (header === "Attending") return params["Guests"] === "0" ? "No" : "Yes";
      return clean_(params[header]);
    });

    sheet.appendRow(row);
    return json_({ result: "success" });
  } catch (err) {
    return json_({ result: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Gets the tab, creating it with a styled header row the first time. */
function getSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) {
    sheet = ss.insertSheet(config.name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(config.headers);
    sheet.getRange(1, 1, 1, config.headers.length)
      .setFontWeight("bold")
      .setBackground("#E9D5FF");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Trims input and stops values starting with = + - @ being run as formulas. */
function clean_(value) {
  const text = String(value == null ? "" : value).trim().slice(0, 2000);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Optional: run once from the editor to create both tabs and approve access. */
function setup() {
  getSheet_(SHEETS.rsvp);
  getSheet_(SHEETS.wish);
}
