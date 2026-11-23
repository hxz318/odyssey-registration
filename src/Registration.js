function buildTripperStatus() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const registrationSheet = ss.getSheetByName(REGISTRATION_SHEET);
  const data = registrationSheet.getDataRange().getValues();
  Logger.log(data);
}

function updateRegistrationFollowUpStatuses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const registrationSheet = ss.getSheetByName("Registrations");
  const followUpSheet = ss.getSheetByName("FollowUpResponses");
  const registrationData = registrationSheet.getDataRange().getValues();
  const followUpData = followUpSheet.getDataRange().getValues();
  const registrationHeaders = getHeaderMap(registrationData[0]);
  const followUpHeaders = getHeaderMap(followUpData[0]);

  for (let i = 1; i < registrationData.length; i++) {
    registrationSheet.getRange(i + 1, registrationHeaders["follow-up status"] + 1).setValue("NOT_SUBMITTED");
    registrationSheet.getRange(i + 1, registrationHeaders["follow-up row"] + 1).setValue("");
  }

  for (let i = 1; i < followUpData.length; i++) {
    const registrationRow = followUpData[i][followUpHeaders["registration row"]];
    const overallStatus = followUpData[i][followUpHeaders["overall status"]];
    if (registrationRow) {
      registrationSheet.getRange(registrationRow, registrationHeaders["follow-up status"] + 1).setValue(overallStatus || "SUBMITTED");
      registrationSheet.getRange(registrationRow, registrationHeaders["follow-up row"] + 1).setValue(i + 1);
    }
  }
}