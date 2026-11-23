function sameDate(date1, date2) {
  if (!date1 || !date2) return false;

  const d1 = new Date(date1);
  const d2 = new Date(date2);

  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function findMatchingParticipant(submission, participants) {
  const firstName = normalize(submission.firstName);
  const lastName = normalize(submission.lastName);
  const email = normalize(submission.email);
  const netID = normalize(submission.netID);
  const studentID = normalize(submission.studentID);

  if (studentID && studentID !== "not yet assigned") {
    const match = participants.find(p => p.studentID === studentID);
    if (match) {
      return {
        status: "MATCHED",
        participant: match,
        matchedBy: "STUDENT_ID"
      };
    }
  }

  if (netID && netID !== "n/a") {
    const match = participants.find(p => p.netID === netID);
    if (match) {
      return {
        status: "MATCHED",
        participant: match,
        matchedBy: "NETID"
      };
    }
  }

  if (email) {
    const match = participants.find(p => p.cornellEmail === email);
    if (match) {
      return {
        status: "MATCHED",
        participant: match,
        matchedBy: "CORNELL_EMAIL"
      };
    }
  }

  if (email) {
    const match = participants.find(p => p.registrationEmail === email);
    if (match) {
      return {
        status: "MATCHED",
        participant: match,
        matchedBy: "REGISTRATION_EMAIL"
      };
    }
  }

  if (email) {
    const match = participants.find(p => p.primaryEmail === email);
    if (match) {
      return {
        status: "MATCHED",
        participant: match,
        matchedBy: "PRIMARY_EMAIL"
      };
    }
  }

  if (email) {
    const match = participants.find(p => p.alternateEmail === email);
    if (match) {
      return {
        status: "NEEDS_REVIEW",
        participant: match,
        matchedBy: "ALTERNATE_EMAIL"
      };
    }
  }

  if (submission.dateOfBirth) {
    const dobMatches = participants.filter(p => {
      return (
        p.firstName === firstName &&
        p.lastName === lastName &&
        sameDate(p.dateOfBirth, submission.dateOfBirth)
      );
    });
    if (dobMatches.length === 1) {
      return {
        status: "NEEDS_REVIEW",
        participant: dobMatches[0],
        matchedBy: "NAME_DOB"
      };
    }
  }

  const nameMatches = participants.filter(p => p.firstName === firstName && p.lastName === lastName);

  if (nameMatches.length === 1) {
    return {
      status: "NEEDS_REVIEW",
      participant: nameMatches[0],
      matchedBy: "NAME_ONLY"
    };
  }

  if (nameMatches.length > 1) {
    return {
      status: "NEEDS_REVIEW",
      candidates: nameMatches,
      matchedBy: "DUPLICATE_NAME"
    };
  }

  return {status: "NO_MATCH"};
}

function testMatching() {
  const participants = getParticipants();
  const testSubmission = {
    firstName: "Sam",
    lastName: "Lee",
    email: "different@gmail.com",
    dateOfBirth: new Date(2007, 8, 29),
    netID: "",
    studentID: ""
  };
  const result = findMatchingParticipant(testSubmission, participants);
  Logger.log(result);
}