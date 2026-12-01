function inspectUploadedFile(fileUrl) {
  if (!fileUrl) {
    return {
      status: "NOT_SUBMITTED",
      issue: "No file uploaded"
    };
  }

  const match = String(fileUrl).match(
    /(?:\/d\/|[?&]id=)([\w-]+)/
  );

  if (!match) {
    return {
      status: "NEEDS_REVIEW",
      issue: "Could not identify uploaded file"
    };
  }

  try {
    const file = DriveApp.getFileById(match[1]);
    const mimeType = file.getMimeType();

    if (mimeType.startsWith("image/")) {
      return {
        status: "NEEDS_REVIEW",
        issue: "Photo upload - manual review required"
      };
    }

    if (mimeType === "application/pdf") {
      return {
        status: "PENDING_VALIDATION",
        issue: ""
      };
    }

    return {
      status: "NEEDS_REVIEW",
      issue: "Unsupported file type"
    };

  } catch (error) {
    return {
      status: "NEEDS_REVIEW",
      issue: "Unable to access uploaded file"
    };
  }
}

function testUploadedFile() {
  const result = inspectUploadedFile("https://drive.google.com/file/d/1bi5KyZ3kU1enKoaJPZF10Rf7BAgjLvI8/view?usp=drive_link");
  Logger.log(result);
}

function testActualUploads() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("FollowUpUploadTest");
  const data = sheet.getDataRange().getValues();
  const headers = getHeaderMap(data[0]);
  const formNames = [
    "medical form",
    "participant waiver",
    "equipment rental form",
    "financial assistance form"
  ];
  const row = data[1];

  formNames.forEach(formName => {
    const fileUrl = row[headers[formName]];
    const result = inspectUploadedFile(fileUrl);
    Logger.log({
      form: formName,
      status: result.status,
      issue: result.issue
    });
  });
}

function testPdfLibrary() {
  Logger.log(typeof PDFLib);
  if (typeof PDFLib !== "undefined") {
    Logger.log(typeof PDFLib.PDFDocument);
  }
}

async function testReadPdfFields() {
  const fileUrl = "https://drive.google.com/file/d/1MXz9294r4oGCUD_2jS3c_gw3gm9u_trD/view?usp=sharing";
  const match = fileUrl.match(/(?:\/d\/|[?&]id=)([\w-]+)/);
  const file = DriveApp.getFileById(match[1]);
  const bytes = new Uint8Array(file.getBlob().getBytes());
  const pdfDoc = await PDFLib.PDFDocument.load(bytes, {parseSpeed: PDFLib.ParseSpeeds.Fastest});
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  Logger.log("Total fields: " + fields.length);

  fields.forEach(field => {
    let value;
    if (field instanceof PDFLib.PDFTextField) {
      value = field.getText() || "";
    } else if (field instanceof PDFLib.PDFCheckBox) {
      value = field.isChecked();
    } else if (field instanceof PDFLib.PDFRadioGroup) {
      value = field.getSelected() || "";
    } else if (field instanceof PDFLib.PDFDropdown) {
      value = field.getSelected();
    } else {
      value = "MANUAL_REVIEW_REQUIRED";
    }

    Logger.log({
      name: field.getName(),
      type: field.constructor.name,
      value: value
    });
  });
}