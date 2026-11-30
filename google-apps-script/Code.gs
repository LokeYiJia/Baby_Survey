var LEADS_GATHERING_SPREADSHEET_ID = "1PWhuDutSTs1Bg2lirVozX75ToFkvvnQBhF0Lmethncw";
var SHEET_NAME = "Baby Fair Survey";
var SCRIPT_BUILD = "2026-10-09-baby-fair-no-agent-reports-v5";

var EXPECTED_HEADERS = [
  "Full Name",
  "Contact Number",
  "Last 4 Digits of IC",
  "Age",
  "Occupation",
  "Current Stage",
  "Current Week of Pregnancy",
  "Expected Due Date",
  "Baby's Age",
  "Number of Children",
  "Parental Protection Check",
  "Main Concerns",
  "Existing Insurance Coverage",
  "Current Insurance Company",
  "Previous Insurance Agent Satisfaction",
  "Roadshow Location",
  "Presentation Done",
  "Potential Follow Up",
  "On the Spot Close Case",
  "ANP",
  "Gave out Gifts?",
  "Gift Details",
  "Remarks",
  "Agent Name",
  "Agent ID",
  "Agent Email",
  "GM Name",
  "Submission Timestamp",
  "Submission ID",
  "Email Sent Timestamp"
];

// Run this function from the Apps Script editor to verify access to the
// destination without creating a test submission. Do not run doPost manually;
// its event argument is supplied only by an HTTP POST to the deployed web app.
function testDestinationConnection() {
  var spreadsheet = getLeadsGatheringSpreadsheet_();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Sheet tab not found: " + SHEET_NAME);
  verifyHeaders_(sheet);

  var message = "Connection successful: " + spreadsheet.getName()
    + " > " + sheet.getName() + " (" + EXPECTED_HEADERS.length + " headers verified).";
  Logger.log(message);
  return message;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) throw new Error("Missing request body.");
    var data = JSON.parse(e.postData.contents);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid payload.");
    if (!/^\d{4}$/.test(String(data.icLast4 == null ? "" : data.icLast4))) {
      throw new Error("Last 4 digits of IC must contain exactly 4 numbers.");
    }
    if (!/^\d{5,6}$/.test(String(data.agentId == null ? "" : data.agentId))) {
      throw new Error("Agent ID must contain 5 or 6 numbers.");
    }
    if (["Smart Kiddies", "TCE baby"].indexOf(String(data.roadshowLocation || "")) === -1) {
      throw new Error("Roadshow Location must be Smart Kiddies or TCE baby.");
    }

    lock.waitLock(30000);
    var spreadsheet = getLeadsGatheringSpreadsheet_();
    spreadsheet.setSpreadsheetTimeZone("Asia/Kuala_Lumpur");
    var sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error("Sheet tab not found: " + SHEET_NAME);
    verifyHeaders_(sheet);

    var submittedAt = new Date();
    var submissionId = Utilities.getUuid();
    var row = [
      safeCell_(data.fullName),
      forcedTextCell_(data.contactNumber),
      forcedTextCell_(data.icLast4),
      safeCell_(data.ageBand),
      safeCell_(data.occupation),
      safeCell_(data.currentStage),
      safeCell_(data.pregnancyWeek),
      safeCell_(data.expectedDueDate),
      safeCell_(data.babyAge),
      safeCell_(data.numberOfChildren),
      safeCell_(data.prenatalPreparedness),
      safeCell_(data.mainConcerns),
      safeCell_(data.existingCoverage),
      safeCell_(data.currentInsurer),
      safeCell_(data.agentSatisfaction),
      safeCell_(data.roadshowLocation),
      safeCell_(data.presentationDone),
      safeCell_(data.potentialFollowUp),
      safeCell_(data.onTheSpotCloseCase),
      safeCell_(data.anp),
      safeCell_(data.gaveOutGifts),
      safeCell_(data.giftDetails),
      safeCell_(data.remarks),
      safeCell_(data.agentName),
      forcedTextCell_(data.agentId),
      safeCell_(data.agentEmail).toLowerCase(),
      safeCell_(data.gmName),
      submittedAt,
      submissionId,
      ""
    ];

    var targetRow = sheet.getLastRow() + 1;
    sheet.getRange(targetRow, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 3).setNumberFormat("@");
    sheet.getRange(targetRow, 25).setNumberFormat("@");
    sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
    sheet.getRange(targetRow, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 3).setNumberFormat("@");
    sheet.getRange(targetRow, 25).setNumberFormat("@");
    sheet.getRange(targetRow, 28).setNumberFormat("yyyy-mm-dd hh:mm:ss");
    SpreadsheetApp.flush();

    return jsonResponse_({ success: true, submissionId: submissionId });
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonResponse_({ success: false, error: "[" + SCRIPT_BUILD + "] " + (error && error.message ? error.message : "Unable to process survey.") });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function verifyHeaders_(sheet) {
  var headers = sheet.getRange(1, 1, 1, EXPECTED_HEADERS.length).getDisplayValues()[0];
  var mismatches = [];
  EXPECTED_HEADERS.forEach(function (expected, index) {
    if (headers[index] !== expected) mismatches.push("Column " + (index + 1) + ': expected "' + expected + '", found "' + (headers[index] || "(blank)") + '"');
  });
  if (mismatches.length) throw new Error("Sheet header mismatch. " + mismatches.join("; "));
}

function getLeadsGatheringSpreadsheet_() {
  return SpreadsheetApp.openById(LEADS_GATHERING_SPREADSHEET_ID);
}

function safeCell_(value) { var text = value == null ? "" : String(value); return /^[=+\-@]/.test(text) ? "'" + text : text; }
function forcedTextCell_(value) { var text = value == null ? "" : String(value); return text === "" ? "" : "'" + text; }
function jsonResponse_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
