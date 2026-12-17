const API_TOKEN = 'my-secret-english-2026';
const SHEET_NAME = 'cards';
const HEADERS = [
  'id','term','meaning','sentence','translation','note',
  'source','status','interval','next_review','review_count','created_at'
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
  } else if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
  }
  return sh;
}

function jsonRes_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.token !== API_TOKEN) {
    return jsonRes_({ ok: false, error: 'Unauthorized' });
  }
  const sh = getSheet_();
  const values = sh.getDataRange().getValues();
  const cards = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (!row[0] && !row[1]) continue;
    const item = {};
    HEADERS.forEach((h, idx) => {
      let v = row[idx];
      if (v instanceof Date) {
        v = Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-MM-dd');
      }
      item[h] = v === undefined || v === null ? '' : v;
    });
    item.interval = Number(item.interval) || 0;
    item.review_count = Number(item.review_count) || 0;
    cards.push(item);
  }
  return jsonRes_({ ok: true, cards: cards });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.token !== API_TOKEN) {
      return jsonRes_({ ok: false, error: 'Unauthorized' });
    }
    const sh = getSheet_();
    const action = body.action;

    if (action === 'add' && Array.isArray(body.cards)) {
      const rows = body.cards.map(c => HEADERS.map(h => c[h] !== undefined ? c[h] : ''));
      if (rows.length > 0) {
        sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
      }
      return jsonRes_({ ok: true, added: rows.length });
    }

    if (action === 'update' && body.card && body.card.id) {
      const values = sh.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(body.card.id)) {
          const row = HEADERS.map(h => body.card[h] !== undefined ? body.card[h] : '');
          sh.getRange(i + 1, 1, 1, HEADERS.length).setValues([row]);
          return jsonRes_({ ok: true, updated: true });
        }
      }
      const row = HEADERS.map(h => body.card[h] !== undefined ? body.card[h] : '');
      sh.appendRow(row);
      return jsonRes_({ ok: true, appended: true });
    }

    if (action === 'delete' && body.id) {
      const values = sh.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(body.id)) {
          sh.deleteRow(i + 1);
          return jsonRes_({ ok: true, deleted: true });
        }
      }
      return jsonRes_({ ok: true, deleted: false });
    }

    return jsonRes_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonRes_({ ok: false, error: String(err) });
  }
}
