function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getHeaderMap(headers) {
  const map = {};
  headers.forEach((header, index) => {map[normalize(header)] = index;});
  return map;
}

function getParticipants() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(REGISTRATION_SHEET);
  const data = sheet.getDataRange().getValues();
  const headers = getHeaderMap(data[0]);
  const participants = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    participants.push({
      rowNumber: i + 1,
      firstName: normalize(row[headers["first name"]]),
      lastName: normalize(row[headers["last name"]]),
      dateOfBirth: row[headers["date of birth"]],
      registrationTimestamp: row[headers["timestamp"]],
      netID: normalize(row[headers["cornell netid"]]),
      cornellEmail:
        normalize(row[headers["cornell netid"]]) &&
        normalize(row[headers["cornell netid"]]) !== "n/a" ? normalize(row[headers["cornell netid"]]) + "@cornell.edu": "",
      studentID: normalize(row[headers["7 digit student id number"]]),
      registrationEmail: normalize(row[headers["email address"]]),
      alternateEmail: normalize(row[headers["alternate email address"]]),
      primaryEmail: normalize(row[headers["primary email address (netid@cornell.edu type preferred)"]]),
    });
  }
  
  return participants;
}