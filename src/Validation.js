
function validateFollowUpSubmission(submission) {
  const issues = [];
  if (!submission.firstName) {
    issues.push("Missing first name");
  }
  if (!submission.lastName) {
    issues.push("Missing last name");
  }
  if (!submission.email) {
    issues.push("Missing email");
  }
  return {valid: issues.length === 0, issues: issues};
}

function testValidation() {
  const testSubmission = {
    firstName: "Sam",
    lastName: "Lee",
    email: ""
  };
  Logger.log(validateFollowUpSubmission(testSubmission));
}

function updateFollowUpValidationStatuses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpResponses");
  const data = sheet.getDataRange().getValues();
  const headers = getHeaderMap(data[0]);
  const submissions = getFollowUpSubmissions();
  submissions.forEach(submission => {
    const result = validateFollowUpSubmission(submission);
    const row = submission.rowNumber;
    sheet.getRange(row, headers["validation status"] + 1).setValue(result.valid ? "COMPLETE" : "NEEDS_CORRECTION");
    sheet.getRange(row, headers["issues"] + 1).setValue(result.issues.join(", "));
  });
}

function getOverallStatus(matchStatus, validationStatus) {
  if (matchStatus === "NO_MATCH") {
    return "NEEDS_REVIEW";
  }
  if (matchStatus === "NEEDS_REVIEW") {
    return "NEEDS_REVIEW";
  }
  if (
    matchStatus === "MATCHED" &&
    validationStatus === "NEEDS_CORRECTION"
  ) {
    return "NEEDS_CORRECTION";
  }
  if (
    matchStatus === "MATCHED" &&
    validationStatus === "COMPLETE"
  ) {
    return "COMPLETE";
  }
  return "NEEDS_REVIEW";
}