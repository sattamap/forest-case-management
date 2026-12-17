
import api from "./api";

import type {
  SignatureProfile,
  SignatureUploadInput,
  SignatureUploadResponse,
} from "../types/signature.types";

interface SignatureResponse {
  success: boolean;
  signatureProfile: SignatureProfile | null;
}

export const getMySignature = async (): Promise<SignatureProfile | null> => {
  const response = await api.get<SignatureResponse>("/signatures/me");
  return response.data.signatureProfile;
};

export const uploadMySignature = async (
  input: SignatureUploadInput
): Promise<SignatureUploadResponse> => {
  const formData = new FormData();

  formData.append("signature", input.signature);
  formData.append("designation", input.designation);

  const response = await api.post<SignatureUploadResponse>(
    "/signatures/me",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
