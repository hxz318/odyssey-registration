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
      netID: normalize(row[headers["cornell netid"]]),
      studentID: normalize(row[headers["7 digit student id number"]]),
      emails: [
        normalize(row[headers["email address"]]),
        normalize(row[headers["alternate email address"]]),
        normalize(row[headers["primary email address (netid@cornell.edu type preferred)"]])
      ].filter(email => email !== "")
    });
  }
  
  return participants;
}