/**
 * Bangladesh POR Form No. 1646
 *
 * These interfaces mirror backend por.validator.ts.
 * Date values are represented as ISO strings in the frontend.
 */

// --------------------------------------------------
// Approval information
// --------------------------------------------------

export interface PORApproval {
  approvedBy: string;
  designation: string;
  approvalMethod: "digital" | "manual";
  approvedAt?: string;
  signatureFileUrl?: string;
}

// --------------------------------------------------
// POR number
// --------------------------------------------------

export interface PORNumber {
  part1: string;
  part2: string;
  part3: string;
}

// --------------------------------------------------
// Office information
// --------------------------------------------------

export interface POROfficeInformation {
  division: string;
  porNumber: PORNumber;
  porDate: string;
  revenueStation: string;
  range: string;
}

// --------------------------------------------------
// Offence information
// --------------------------------------------------

export interface POROffenceInformation {
  offenceType: string;
  discoveryDateTime: string;
  offenceLocation: string;
  discoveredBy: string;
}

// --------------------------------------------------
// Accused person information
// --------------------------------------------------

export interface PORAccused {
  name: string;
  fatherName: string;
  village: string;
  policeStation: string;
  district: string;
}

/**
 * Accused person information while saving a draft.
 * Fields can be completed gradually.
 */
export type PORAccusedDraft = Partial<PORAccused>;

// Tiptap rich-text document types

export interface PORRichTextMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface PORRichTextNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: PORRichTextNode[];
  marks?: PORRichTextMark[];
  text?: string;
}

export interface PORRichTextDocument {
  type: "doc";
  content: PORRichTextNode[];
}

// Page 2: Detailed report
export interface PORDetailedReport {
  // Legacy field: supports previously saved reports.
  narrative?: string;

  // New field: Tiptap editor content.
  content?: PORRichTextDocument;
}
// --------------------------------------------------
// Forwarding information
// --------------------------------------------------

export interface PORForwardingToForestConservator {
  memoNumber: string;
  memoDate: string;
  forwardingText?: string;
  approval?: PORApproval;
}

export interface PORForwardingToMagistrate {
  memoNumber: string;
  memoDate: string;
  forwardingText?: string;
  approval?: PORApproval;
}
export interface PORForwardingInformation {
  toForestConservator?: PORForwardingToForestConservator;
  toMagistrate?: PORForwardingToMagistrate;
}

// --------------------------------------------------
// Complete POR Form
// --------------------------------------------------

export interface PORFormData {
  formNumber: "1646";

  officeInformation: POROfficeInformation;

  offenceInformation: POROffenceInformation;

  applicableLawsAndSections: string;

  accusedPersons: PORAccused[];

  witnesses: string[];

  detailedReport: PORDetailedReport;

  accusedStatement: string;

  forwardingInformation?: PORForwardingInformation;
}

// --------------------------------------------------
// POR submission data
// --------------------------------------------------

export interface PORSubmissionData extends Omit<
  PORFormData,
  "applicableLawsAndSections"
> {
  applicableLawsAndSections?: string;
}

// --------------------------------------------------
// POR draft data
// --------------------------------------------------

export interface PORDraftData {
  formNumber?: "1646";

  officeInformation?: Partial<POROfficeInformation>;

  offenceInformation?: Partial<POROffenceInformation>;

  applicableLawsAndSections?: string;

  accusedPersons?: PORAccusedDraft[];

  witnesses?: string[];

  detailedReport?: Partial<PORDetailedReport>;
  accusedStatement?: string;

  forwardingInformation?: {
    toForestConservator?: Partial<PORForwardingToForestConservator>;

    toMagistrate?: Partial<PORForwardingToMagistrate>;
  };
}
