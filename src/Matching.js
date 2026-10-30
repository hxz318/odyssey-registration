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
    const matches = participants.filter(p => p.emails.includes(email));
    if (matches.length === 1) {
      return {
        status: "MATCHED",
        participant: matches[0],
        matchedBy: "EMAIL"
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
    firstName: "a",
    lastName: "b",
    email: "ab@gmail.com",
    netID: "",
    studentID: ""
  };
  const result =
    findMatchingParticipant(testSubmission, participants);
  Logger.log(result);
}