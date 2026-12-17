export interface SignatureProfile {
  imageUrl: string;
  designation: string;
}

export interface SignatureUploadInput {
  signature: File;
  designation: string;
}

export interface SignatureUploadResponse {
  success: boolean;
  message: string;
  signatureProfile: SignatureProfile;
}