/**
 * STI Student App - Apps Script backend
 *
 * Bound to the STI Student Content spreadsheet.
 *
 * Students tab columns: StudentID | RollNo | Name | SheetName
 * Content tabs columns:  Language | Subject | Grade | Exam | Year | Type | URL
 * Logs tab columns:      Timestamp | StudentID | Event | Metadata
 *
 * Deploy as a Web App (Execute as: Me, Access: Anyone) and use the /exec URL
 * as VITE_GOOGLE_DATA_API.
 */

var STUDENTS_SHEET = 'Students';
var LOGS_SHEET = 'Logs';

function doGet(e) {
  try {
    var student = String(e.parameter.student || '').trim();
    var roll = String(e.parameter.roll || '').trim();

    if (!student || !roll) {
      return jsonOut({ error: 'Missing student or roll' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var studentsSheet = ss.getSheetByName(STUDENTS_SHEET);
    if (!studentsSheet) {
      return jsonOut({ error: 'Students sheet not found' });
    }

    var studentRow = findStudent(studentsSheet, student, roll);
    if (!studentRow) {
      return jsonOut({ error: 'Invalid StudentID or Roll No' });
    }

    var contentSheet = ss.getSheetByName(studentRow.sheetName);
    if (!contentSheet) {
      return jsonOut({ error: 'Content sheet not found: ' + studentRow.sheetName });
    }

    var items = readContentItems(contentSheet);

    return jsonOut({
      student: {
        id: student,
        name: studentRow.name,
        rollNo: roll
      },
      items: items
    });
  } catch (err) {
    return jsonOut({ error: String(err) });
  }
}

function findStudent(sheet, student, roll) {
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h).trim().toLowerCase(); });

  var iStudent = headers.indexOf('studentid');
  var iRoll = headers.indexOf('rollno');
  var iName = headers.indexOf('name');
  var iSheet = headers.indexOf('sheetname');

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var rowStudent = String(row[iStudent] || '').trim().toLowerCase();
    var rowRoll = String(row[iRoll] || '').trim().toLowerCase();
    if (rowStudent === student.toLowerCase() && rowRoll === roll.toLowerCase()) {
      return {
        name: iName >= 0 ? String(row[iName] || '').trim() : '',
        sheetName: iSheet >= 0 ? String(row[iSheet] || '').trim() : ''
      };
    }
  }
  return null;
}

function readContentItems(sheet) {
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h).trim().toLowerCase(); });

  var cols = {
    language: headers.indexOf('language'),
    subject: headers.indexOf('subject'),
    grade: headers.indexOf('grade'),
    exam: headers.indexOf('exam'),
    year: headers.indexOf('year'),
    type: headers.indexOf('type'),
    url: headers.indexOf('url')
  };

  var items = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var url = cell(row, cols.url);
    if (!url) continue; // skip blank rows

    items.push({
      id: 'r' + (r + 1),
      language: cell(row, cols.language),
      subject: cell(row, cols.subject),
      grade: cell(row, cols.grade),
      exam: cell(row, cols.exam),
      year: cell(row, cols.year, true),
      type: cell(row, cols.type).toLowerCase(),
      url: url
    });
  }
  return items;
}

function cell(row, index, raw) {
  if (index < 0 || index >= row.length) return '';
  var v = row[index];
  if (v === null || v === undefined) return '';
  if (v instanceof Date) {
    return Utilities.formatDate(v, 'Asia/Kolkata', raw ? 'yyyy-MM-dd' : 'dd MMM yyyy');
  }
  return String(v).trim();
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Optional: append activity events to the Logs tab.
// The current frontend does not call this, but it is kept for future use.
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var logSheet = ss.getSheetByName(LOGS_SHEET);
    if (logSheet) {
      logSheet.appendRow([
        new Date(),
        body.studentId || '',
        body.event || '',
        JSON.stringify(body)
      ]);
    }
    return jsonOut({ success: true });
  } catch (err) {
    return jsonOut({ error: String(err) });
  }
}
