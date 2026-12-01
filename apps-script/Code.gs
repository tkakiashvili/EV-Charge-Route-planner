  // EV Charge Route: saves answers sent by the website into this Google Sheet.
  // Paste this whole file into Extensions -> Apps Script (replace everything there).
  // Needs a Script Property named SHARED_SECRET with the same value as SHEETS_SECRET in .env.local.

  const SHEET_NAME = 'Responses';

  function doPost(e) {
    try {
      const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

      const secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
      if (!secret || body.secret !== secret) return reply({ ok: false, error: 'unauthorized' });

      const fields = body.fields;
      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return reply({ ok: false, error: 'bad_fields' });

      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

        // Header row: "time" first, then one column per field name. New field names get new columns.
        let headers = sheet.getLastRow() > 0 ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : ['time'];
        for (const key of Object.keys(fields)) {
          if (headers.indexOf(key) === -1) headers.push(key);
        }
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
        sheet.setFrozenRows(1);

        sheet.appendRow(headers.map((h) => (h === 'time' ? new Date() : clean(fields[h]))));
      } finally {
        lock.releaseLock();
      }
      return reply({ ok: true });
    } catch (err) {
      return reply({ ok: false, error: 'server_error' });
    }
  }

  // Returns the saved rows for the website's survey results, WITHOUT the name and email columns.
  // Called by the website's server with ?secret=... (the same SHARED_SECRET).
  const PRIVATE_COLUMNS = ['name', 'email'];

  function doGet(e) {
    try {
      const secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
      if (!secret || !e || !e.parameter || e.parameter.secret !== secret) return reply({ ok: false, error: 'unauthorized' });

      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
      if (!sheet || sheet.getLastRow() < 2) return reply({ ok: true, rows: [] });

      const values = sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getValues();
      const headers = values[0];
      const rows = values.slice(1).map((r) => {
        const row = {};
        headers.forEach((h, i) => {
          if (PRIVATE_COLUMNS.indexOf(h) === -1) row[h] = r[i] instanceof Date ? r[i].toISOString() : r[i];
        });
        return row;
      });
      return reply({ ok: true, rows: rows });
    } catch (err) {
      return reply({ ok: false, error: 'server_error' });
    }
  }

  // Turns a value into safe text for one cell.
  function clean(v) {
    if (v === undefined || v === null) return '';
    let s = typeof v === 'string' ? v : JSON.stringify(v);
    s = s.slice(0, 2000);
    // A cell starting with = + - @ would run as a formula, so it is stored as plain text.
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return s;
  }

  function reply(obj) {
    return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  }
