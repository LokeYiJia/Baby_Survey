var SHEET_NAME = "Baby Fair Survey";
var SCRIPT_BUILD = "2026-08-30-baby-fair-split-agent-reports-v4";
// Consumer Apps Script accounts allow 200 KB per email body. Keep a safety
// margin for HTML encoding and message metadata.
var MAX_REPORT_BODY_BYTES = 180 * 1024;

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

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Agent Reports")
    .addItem("Send unsent Baby Fair reports", "sendAgentReports")
    .addToUi();
}

function authorizeMailSending() {
  Logger.log("Remaining daily recipient quota: " + MailApp.getRemainingDailyQuota());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) throw new Error("Missing request body.");
    var data = JSON.parse(e.postData.contents);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid payload.");

    lock.waitLock(30000);
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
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
      safeCell_(data.agentId),
      safeCell_(data.agentEmail).toLowerCase(),
      safeCell_(data.gmName),
      submittedAt,
      submissionId,
      ""
    ];

    var targetRow = sheet.getLastRow() + 1;
    sheet.getRange(targetRow, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 3).setNumberFormat("@");
    sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
    sheet.getRange(targetRow, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 3).setNumberFormat("@");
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

function sendAgentReports() {
  var ui = SpreadsheetApp.getUi();
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error("Sheet tab not found: " + SHEET_NAME);
    verifyHeaders_(sheet);
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      ui.alert("Baby Fair Agent Reports", "There are no submissions to send.", ui.ButtonSet.OK);
      return;
    }

    var rows = sheet.getRange(2, 1, lastRow - 1, EXPECTED_HEADERS.length).getDisplayValues();
    var groups = {};
    var invalidEmail = 0;
    rows.forEach(function (values, index) {
      if (values[29].trim() !== "") return;
      var email = String(values[25] || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { invalidEmail++; return; }
      if (!groups[email]) groups[email] = [];
      groups[email].push({ rowNumber: index + 2, values: values });
    });

    var recipients = Object.keys(groups);
    if (!recipients.length) {
      ui.alert("Baby Fair Agent Reports", "No unsent submissions with a valid agent email were found." + skippedMessage_(invalidEmail), ui.ButtonSet.OK);
      return;
    }
    var batchesByRecipient = {};
    var emailCount = 0;
    recipients.forEach(function (email) {
      batchesByRecipient[email] = splitAgentReportLeads_(email, groups[email]);
      emailCount += batchesByRecipient[email].length;
    });
    var quota = MailApp.getRemainingDailyQuota();
    if (quota < emailCount) throw new Error("Not enough email quota. " + emailCount + " report email(s) are ready, but only " + quota + " recipients remain today.");

    var sentAt = new Date();
    var totalLeads = 0;
    recipients.forEach(function (email) {
      var leads = groups[email];
      var batches = batchesByRecipient[email];
      batches.forEach(function (batch, batchIndex) {
        var report = buildAgentReport_(email, batch);
        var partLabel = batches.length > 1 ? " (Part " + (batchIndex + 1) + " of " + batches.length + ")" : "";
        MailApp.sendEmail({
          to: email,
          subject: "Baby Fair Lead Report" + partLabel + " - " + batch.length + (batch.length === 1 ? " lead" : " leads"),
          body: report.text,
          htmlBody: report.html,
          name: "Baby Fair Survey"
        });
        batch.forEach(function (lead) {
          sheet.getRange(lead.rowNumber, 30).setValue(sentAt).setNumberFormat("yyyy-mm-dd hh:mm:ss");
        });
      });
      totalLeads += leads.length;
    });
    SpreadsheetApp.flush();
    ui.alert("Baby Fair Agent Reports Sent", "Sent " + emailCount + " report email(s) to " + recipients.length + " agent(s), containing " + totalLeads + " lead(s)." + skippedMessage_(invalidEmail), ui.ButtonSet.OK);
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    ui.alert("Baby Fair Agent Reports Failed", error && error.message ? error.message : "Unable to send reports.", ui.ButtonSet.OK);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function splitAgentReportLeads_(agentEmail, leads) {
  var batches = [];
  var current = [];
  leads.forEach(function (lead) {
    var candidate = current.concat([lead]);
    var report = buildAgentReport_(agentEmail, candidate);
    if (current.length && reportBodyBytes_(report) > MAX_REPORT_BODY_BYTES) {
      batches.push(current);
      current = [lead];
      report = buildAgentReport_(agentEmail, current);
    } else {
      current = candidate;
    }
    if (reportBodyBytes_(report) > MAX_REPORT_BODY_BYTES) {
      throw new Error("A single lead report for " + agentEmail + " exceeds the safe email body size.");
    }
  });
  if (current.length) batches.push(current);
  return batches;
}

function reportBodyBytes_(report) {
  return Math.max(
    Utilities.newBlob(report.html, "text/html").getBytes().length,
    Utilities.newBlob(report.text, "text/plain").getBytes().length
  );
}

function buildAgentReport_(agentEmail, leads) {
  var generatedAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  var reportHeaders = EXPECTED_HEADERS.slice(0, 28);
  var text = ["Hello " + plainTextCell_(leads[0].values[23]) + ",", "", "Here are " + leads.length + (leads.length === 1 ? " Baby Fair lead" : " Baby Fair leads") + " assigned to " + agentEmail + ".", ""];
  var cards = leads.map(function (lead, leadIndex) {
    text.push("Lead " + (leadIndex + 1));
    var rows = reportHeaders.map(function (header, index) {
      var value = lead.values[index];
      text.push(header + ": " + plainTextCell_(value));
      return "<tr><th style=\"padding:6px 10px;text-align:left;vertical-align:top;background:#fff1f2;border:1px solid #ead9dc;width:230px\">" + escapeHtml_(header) + "</th><td style=\"padding:6px 10px;border:1px solid #ead9dc\">" + escapeHtml_(value) + "</td></tr>";
    }).join("");
    text.push("");
    return "<h3 style=\"color:#d83236;margin:24px 0 8px\">Lead " + (leadIndex + 1) + "</h3><table style=\"border-collapse:collapse;width:100%;max-width:850px\">" + rows + "</table>";
  }).join("");
  text.push("Report generated: " + generatedAt);
  return {
    text: text.join("\n"),
    html: "<div style=\"font-family:Arial,Helvetica,sans-serif;color:#172033\"><h2 style=\"color:#d83236\">Baby Fair Lead Report</h2><p>Here are <strong>" + leads.length + (leads.length === 1 ? " lead" : " leads") + "</strong> assigned to " + escapeHtml_(agentEmail) + ".</p>" + cards + "<p style=\"margin-top:24px;color:#687083\">Report generated: " + escapeHtml_(generatedAt) + "</p></div>"
  };
}

function skippedMessage_(invalidEmail) {
  var messages = [];
  if (invalidEmail) messages.push(invalidEmail + " row(s) with invalid agent email");
  return messages.length ? "\n\n" + messages.join("; ") + "." : "";
}

function verifyHeaders_(sheet) {
  var headers = sheet.getRange(1, 1, 1, EXPECTED_HEADERS.length).getDisplayValues()[0];
  var mismatches = [];
  EXPECTED_HEADERS.forEach(function (expected, index) {
    if (headers[index] !== expected) mismatches.push("Column " + (index + 1) + ': expected "' + expected + '", found "' + (headers[index] || "(blank)") + '"');
  });
  if (mismatches.length) throw new Error("Sheet header mismatch. " + mismatches.join("; "));
}

function plainTextCell_(value) { return String(value == null ? "" : value).replace(/[\t\r\n]+/g, " "); }
function escapeHtml_(value) { return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;"); }
function safeCell_(value) { var text = value == null ? "" : String(value); return /^[=+\-@]/.test(text) ? "'" + text : text; }
function forcedTextCell_(value) { var text = value == null ? "" : String(value); return text === "" ? "" : "'" + text; }
function jsonResponse_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
