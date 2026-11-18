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