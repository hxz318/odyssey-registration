
function validateFollowUpSubmission(submission, participant) {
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
  if (!submission.dateOfBirth) {
    issues.push("Missing date of birth");
  }
  if (!submission.dateSigned) {
    issues.push("Missing date signed");
  }
  if (participant && submission.dateSigned && participant.registrationTimestamp) {
    const signedDate = new Date(submission.dateSigned);
    const registrationDate = new Date(participant.registrationTimestamp);
    if (signedDate < registrationDate) {
      issues.push("Date signed is before registration");
    }
  }

  const today = new Date();
  if (submission.dateOfBirth) {
    const dob = new Date(submission.dateOfBirth);
    if (dob > today) {
      issues.push("Date of birth is in the future");
    }
  }
  if (submission.dateSigned) {
    const signed = new Date(submission.dateSigned);
    if (signed > today) {
      issues.push("Date signed is in the future");
    }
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
  const participants = getParticipants();
  const submissions = getFollowUpSubmissions();
  submissions.forEach(submission => {
    const matchResult = findMatchingParticipant(submission, participants);
    const participant = matchResult.participant || null;
    const result = validateFollowUpSubmission(submission, participant);
    const row = submission.rowNumber;
    sheet.getRange(row, headers["validation status"] + 1).setValue(result.valid ? "COMPLETE" : "NEEDS_CORRECTION");
    sheet.getRange(row, headers["issues"] + 1).setValue(result.issues.join(", "));
  });
}

function getOverallStatus(matchStatus, validationStatus) {
  if (matchStatus === "NO_MATCH") {
    return "NO_REGISTRATION";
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