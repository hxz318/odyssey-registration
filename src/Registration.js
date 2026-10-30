function buildTripperStatus() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const registrationSheet = ss.getSheetByName(REGISTRATION_SHEET);
  const data = registrationSheet.getDataRange().getValues();
  Logger.log(data);
}