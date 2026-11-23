function inspectFollowUpSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpResponses");

  if (!sheet) {
    throw new Error("Could not find FollowUpResponses sheet");
  }

  const data = sheet.getDataRange().getValues();
  if (data.length === 0) {
    Logger.log("FollowUpResponses is empty");
    return;
  }

  const headers = data[0];
  Logger.log("Follow-up headers:");
  headers.forEach((header, index) => {Logger.log(`${index}: ${header}`)});
  Logger.log(`Number of submissions: ${data.length - 1}`);
}

function getFollowUpSubmissions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpResponses");

  if (!sheet) {
    throw new Error("Could not find FollowUpResponses sheet");
  }

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) {
    return [];
  }

  const headers = getHeaderMap(data[0]);
  const submissions = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    submissions.push({
      rowNumber: i + 1,
      firstName: normalize(row[headers["first name"]]),
      lastName: normalize(row[headers["last name"]]),
      email: normalize(row[headers["email"]]),
      dateOfBirth: row[headers["date of birth"]],
      dateSigned: row[headers["date signed"]],
      netID: "",
      studentID: ""
    });
  }
  return submissions;
}

function testAllFollowUpMatching() {
  const participants = getParticipants();
  const submissions = getFollowUpSubmissions();
  submissions.forEach(submission => {
    const result = findMatchingParticipant(submission, participants);
    Logger.log({
      submissionRow: submission.rowNumber,
      name: submission.firstName + " " + submission.lastName,
      status: result.status,
      matchedBy: result.matchedBy || ""
    });
  });
}

function updateFollowUpMatchStatuses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpResponses");
  const data = sheet.getDataRange().getValues();
  const headers = getHeaderMap(data[0]);
  const participants = getParticipants();
  const submissions = getFollowUpSubmissions();
  submissions.forEach(submission => {
    const result = findMatchingParticipant(submission, participants);
    const row = submission.rowNumber;
    sheet.getRange(row, headers["match status"] + 1).setValue(result.status);
    sheet.getRange(row, headers["matched by"] + 1).setValue(result.matchedBy || "");
    sheet.getRange(row, headers["registration row"] + 1).setValue(result.participant ? result.participant.rowNumber: "");
  });
}

function processFollowUpResponses() {
  updateFollowUpMatchStatuses();
  updateFollowUpValidationStatuses();
  updateOverallStatuses();
  updateRegistrationFollowUpStatuses();
}

function updateOverallStatuses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpResponses");
  const data = sheet.getDataRange().getValues();
  const headers = getHeaderMap(data[0]);

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const matchStatus = row[headers["match status"]];
    const validationStatus = row[headers["validation status"]];
    const overallStatus = getOverallStatus(matchStatus, validationStatus);
    sheet.getRange(i + 1, headers["overall status"] + 1).setValue(overallStatus);
  }
}