import type { PORDraftData, PORApproval } from "../types/por.types";

// --------------------------------------------------
// Text helpers
// --------------------------------------------------

function cleanText(value: string | undefined): string | undefined {
  const cleaned = value?.trim();

  return cleaned ? cleaned : undefined;
}

// --------------------------------------------------
// Approval information
// --------------------------------------------------

function cleanApproval(
  approval: PORApproval | undefined,
): PORApproval | undefined {
  if (!approval) return undefined;

  const approvedBy = cleanText(approval.approvedBy);
  const designation = cleanText(approval.designation);

  if (!approvedBy || !designation || !approval.approvalMethod) {
    return undefined;
  }

  const approvedAt = cleanText(approval.approvedAt);
  const signatureFileUrl = cleanText(approval.signatureFileUrl);

  return {
    approvedBy,
    designation,
    approvalMethod: approval.approvalMethod,
    ...(approvedAt ? { approvedAt } : {}),
    ...(signatureFileUrl ? { signatureFileUrl } : {}),
  };
}

// --------------------------------------------------
// Main draft cleaner
// --------------------------------------------------

export function cleanPORDraftData(input: PORDraftData): PORDraftData {
  const result: PORDraftData = {};

  // Form number
  if (input.formNumber) {
    result.formNumber = input.formNumber;
  }

  // --------------------------------------------------
  // Office information
  // --------------------------------------------------

  const office = input.officeInformation;

  if (office) {
    const cleanedOffice: NonNullable<PORDraftData["officeInformation"]> = {};

    const division = cleanText(office.division);
    const porDate = cleanText(office.porDate);
    const revenueStation = cleanText(office.revenueStation);
    const range = cleanText(office.range);

    if (division) cleanedOffice.division = division;
    if (porDate) cleanedOffice.porDate = porDate;

    if (revenueStation) {
      cleanedOffice.revenueStation = revenueStation;
    }

    if (range) cleanedOffice.range = range;

    // Backend requires all three POR number parts
    // whenever the porNumber object is included.
    const part1 = cleanText(office.porNumber?.part1);
    const part2 = cleanText(office.porNumber?.part2);
    const part3 = cleanText(office.porNumber?.part3);

    if (part1 && part2 && part3) {
      cleanedOffice.porNumber = {
        part1,
        part2,
        part3,
      };
    }

    if (Object.keys(cleanedOffice).length > 0) {
      result.officeInformation = cleanedOffice;
    }
  }

  // --------------------------------------------------
  // Offence information
  // --------------------------------------------------

  const offence = input.offenceInformation;

  if (offence) {
    const cleanedOffence: NonNullable<PORDraftData["offenceInformation"]> = {};

    const offenceType = cleanText(offence.offenceType);
    const discoveryDateTime = cleanText(offence.discoveryDateTime);
    const offenceLocation = cleanText(offence.offenceLocation);
    const discoveredBy = cleanText(offence.discoveredBy);

    if (offenceType) {
      cleanedOffence.offenceType = offenceType;
    }

    if (discoveryDateTime) {
      cleanedOffence.discoveryDateTime = discoveryDateTime;
    }

    if (offenceLocation) {
      cleanedOffence.offenceLocation = offenceLocation;
    }

    if (discoveredBy) {
      cleanedOffence.discoveredBy = discoveredBy;
    }

    if (Object.keys(cleanedOffence).length > 0) {
      result.offenceInformation = cleanedOffence;
    }
  }

  // --------------------------------------------------
  // Applicable laws and sections
  // --------------------------------------------------

  const laws = cleanText(input.applicableLawsAndSections);

  if (laws) {
    result.applicableLawsAndSections = laws;
  }

  // --------------------------------------------------
  // Accused persons
  // --------------------------------------------------

  // --------------------------------------------------
  // Accused persons
  // --------------------------------------------------

  if (input.accusedPersons) {
    result.accusedPersons = input.accusedPersons.map((person) => {
      const name = cleanText(person.name);
      const fatherName = cleanText(person.fatherName);
      const village = cleanText(person.village);
      const policeStation = cleanText(person.policeStation);
      const district = cleanText(person.district);

      return {
        ...(name ? { name } : {}),
        ...(fatherName ? { fatherName } : {}),
        ...(village ? { village } : {}),
        ...(policeStation ? { policeStation } : {}),
        ...(district ? { district } : {}),
      };
    });
  }

  // --------------------------------------------------
  // Witnesses
  // --------------------------------------------------

  if (input.witnesses) {
    result.witnesses = input.witnesses
      .map((witness) => witness.trim())
      .filter(Boolean);
  }

  // --------------------------------------------------
  // Detailed report
  // --------------------------------------------------

  const narrative = cleanText(input.detailedReport?.narrative);
  const content = input.detailedReport?.content;

  if (narrative || content) {
    result.detailedReport = {
      ...(narrative ? { narrative } : {}),
      ...(content ? { content } : {}),
    };
  }
  // --------------------------------------------------
  // Accused statement
  // --------------------------------------------------

  const accusedStatement = cleanText(input.accusedStatement);

  if (accusedStatement) {
    result.accusedStatement = accusedStatement;
  }

  // --------------------------------------------------
  // Forwarding information
  // --------------------------------------------------

  const forwarding = input.forwardingInformation;

  if (forwarding) {
    const cleanedForwarding: NonNullable<
      PORDraftData["forwardingInformation"]
    > = {};

    const forest = forwarding.toForestConservator;

    if (forest) {
      const memoNumber = cleanText(forest.memoNumber);
      const memoDate = cleanText(forest.memoDate);
      const approval = cleanApproval(forest.approval);

      if (memoNumber || memoDate || approval) {
        cleanedForwarding.toForestConservator = {
          ...(memoNumber ? { memoNumber } : {}),
          ...(memoDate ? { memoDate } : {}),
          ...(approval ? { approval } : {}),
        };
      }
    }

    const magistrate = forwarding.toMagistrate;

    if (magistrate) {
      const memoNumber = cleanText(magistrate.memoNumber);
      const memoDate = cleanText(magistrate.memoDate);
      const forwardingText = cleanText(magistrate.forwardingText);
      const approval = cleanApproval(magistrate.approval);

      if (memoNumber || memoDate || forwardingText || approval) {
        cleanedForwarding.toMagistrate = {
          ...(memoNumber ? { memoNumber } : {}),
          ...(memoDate ? { memoDate } : {}),
          ...(forwardingText ? { forwardingText } : {}),
          ...(approval ? { approval } : {}),
        };
      }
    }

    if (Object.keys(cleanedForwarding).length > 0) {
      result.forwardingInformation = cleanedForwarding;
    }
  }

  return result;
}
