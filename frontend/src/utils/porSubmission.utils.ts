import type {
  PORDraftData,
  PORRichTextDocument,
  PORRichTextNode,
} from "../types/por.types";

export interface PORValidationError {
  field: string;
  message: string;
}

/**
 * Extracts all text from a Tiptap JSON document.
 * This allows us to validate the actual report text,
 * even when it contains headings, paragraphs, or lists.
 */
function extractRichText(document: PORRichTextDocument | undefined): string {
  if (!document?.content) {
    return "";
  }

  const extractNodeText = (node: PORRichTextNode): string => {
    const currentText = node.text ?? "";

    const childText = node.content?.map(extractNodeText).join(" ") ?? "";

    return `${currentText} ${childText}`;
  };

  return document.content
    .map(extractNodeText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validatePORSubmission(
  data: PORDraftData,
): PORValidationError[] {
  const errors: PORValidationError[] = [];

  const addError = (field: string, message: string) => {
    errors.push({ field, message });
  };

  // Office information
  const office = data.officeInformation;

  if (!office?.division?.trim()) {
    addError("officeInformation.division", "বিভাগের নাম আবশ্যক।");
  }

  if (!office?.porNumber?.part1?.trim()) {
    addError(
      "officeInformation.porNumber.part1",
      "পি.ও.আর নম্বরের প্রথম অংশ আবশ্যক।",
    );
  }

  if (!office?.porNumber?.part2?.trim()) {
    addError(
      "officeInformation.porNumber.part2",
      "পি.ও.আর নম্বরের দ্বিতীয় অংশ আবশ্যক।",
    );
  }

  if (!office?.porNumber?.part3?.trim()) {
    addError(
      "officeInformation.porNumber.part3",
      "পি.ও.আর নম্বরের তৃতীয় অংশ আবশ্যক।",
    );
  }

  if (!office?.porDate?.trim()) {
    addError("officeInformation.porDate", "তারিখ আবশ্যক।");
  }

  if (!office?.revenueStation?.trim()) {
    addError("officeInformation.revenueStation", "রাজস্ব মোকামের নাম আবশ্যক।");
  }

  if (!office?.range?.trim()) {
    addError("officeInformation.range", "রেঞ্জের নাম আবশ্যক।");
  }

  // Offence information
  const offence = data.offenceInformation;

  if (!offence?.offenceType?.trim()) {
    addError("offenceInformation.offenceType", "অপরাধের ধরন আবশ্যক।");
  }

  if (!offence?.discoveryDateTime?.trim()) {
    addError(
      "offenceInformation.discoveryDateTime",
      "অপরাধ উদঘাটনের তারিখ ও সময় আবশ্যক।",
    );
  }

  if (!offence?.offenceLocation?.trim()) {
    addError(
      "offenceInformation.offenceLocation",
      "অপরাধ সংঘটনের স্থান আবশ্যক।",
    );
  }

  if (!offence?.discoveredBy?.trim()) {
    addError(
      "offenceInformation.discoveredBy",
      "উদঘাটনকারী কর্মকর্তার নাম আবশ্যক।",
    );
  }

  // Accused persons
  if (!data.accusedPersons?.length) {
    addError("accusedPersons", "কমপক্ষে একজন আসামির তথ্য দিতে হবে।");
  } else {
    data.accusedPersons.forEach((person, index) => {
      const number = index + 1;

      if (!person.name?.trim()) {
        addError(
          `accusedPersons.${index}.name`,
          `আসামি ${number}-এর নাম আবশ্যক।`,
        );
      }

      if (!person.fatherName?.trim()) {
        addError(
          `accusedPersons.${index}.fatherName`,
          `আসামি ${number}-এর পিতার নাম আবশ্যক।`,
        );
      }

      if (!person.village?.trim()) {
        addError(
          `accusedPersons.${index}.village`,
          `আসামি ${number}-এর গ্রামের নাম আবশ্যক।`,
        );
      }

      if (!person.policeStation?.trim()) {
        addError(
          `accusedPersons.${index}.policeStation`,
          `আসামি ${number}-এর থানার নাম আবশ্যক।`,
        );
      }

      if (!person.district?.trim()) {
        addError(
          `accusedPersons.${index}.district`,
          `আসামি ${number}-এর জেলার নাম আবশ্যক।`,
        );
      }
    });
  }

  // Witnesses are optional.
  // However, an entered witness name cannot be blank.
  data.witnesses?.forEach((witness, index) => {
    if (!witness.trim()) {
      addError(
        `witnesses.${index}`,
        `সাক্ষী ${index + 1}-এর নাম পূরণ করুন অথবা খালি সাক্ষীর ঘরটি বাদ দিন।`,
      );
    }
  });

  // Detailed report:
  // Support both the new Tiptap content and legacy narrative.
  const richText = extractRichText(data.detailedReport?.content);
  const legacyNarrative = data.detailedReport?.narrative?.trim() ?? "";

  const reportText = richText || legacyNarrative;

  if (!reportText) {
    addError("detailedReport.narrative", "ঘটনার বিস্তারিত রিপোর্ট আবশ্যক।");
  }

  // Accused statement is optional at initial submission.

  return errors;
}
