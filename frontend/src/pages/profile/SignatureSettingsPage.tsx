
import { useEffect, useState, type FormEvent } from "react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../hooks/useAuth";

import {
  getMySignature,
  uploadMySignature,
} from "../../services/signature.service";

import type { SignatureProfile } from "../../types/signature.types";

function SignatureSettingsPage() {
  const { user } = useAuth();

  const [signature, setSignature] = useState<SignatureProfile | null>(null);
  const [designation, setDesignation] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadSignature = async () => {
      try {
        const profile = await getMySignature();

        setSignature(profile);

        if (profile) {
          setDesignation(profile.designation);
        }
      } catch {
        setError("Unable to load your signature profile.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadSignature();
  }, []);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setError("");
    setSuccess("");

    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Signature image must not exceed 2 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please select a signature image.");
      return;
    }

    if (designation.trim().length < 2) {
      setError("Please enter your official designation.");
      return;
    }

    try {
      setIsUploading(true);

      const response = await uploadMySignature({
        signature: selectedFile,
        designation: designation.trim(),
      });

      setSignature(response.signatureProfile);
      setDesignation(response.signatureProfile.designation);
      setSelectedFile(null);

      setSuccess(response.message);

      // Reset the file input after successful upload.
      const fileInput = document.getElementById(
        "signature-file"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err
      ) {
        const axiosError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setError(
          axiosError.response?.data?.message ||
            "Signature upload failed. Please try again."
        );
      } else {
        setError("Signature upload failed. Please try again.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Digital Signature
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your official signature for POR forwarding documents.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              Loading signature profile...
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            {signature && (
              <div className="mb-6">
                <h2 className="mb-3 font-semibold text-slate-700">
                  Current Signature
                </h2>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                  <img
                    src={signature.imageUrl}
                    alt="Current digital signature"
                    className="max-h-32 max-w-full object-contain"
                  />

                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    {user.name}
                  </p>

                  <p className="text-sm text-slate-500">
                    {signature.designation}
                  </p>
                </div>
              </div>
            )}

            {!signature && (
              <div className="mb-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <p className="font-medium text-slate-700">
                  No signature uploaded yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Upload your official handwritten signature below.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="signature-file"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Signature Image
                </label>

                <input
                  id="signature-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="block w-full rounded-lg border border-slate-300 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-green-700 file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-green-800"
                />

                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WebP. Maximum size: 2 MB.
                </p>

                {selectedFile && (
                  <p className="mt-2 text-sm text-green-700">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="designation"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Official Designation
                </label>

                <input
                  id="designation"
                  type="text"
                  value={designation}
                  onChange={(event) =>
                    setDesignation(event.target.value)
                  }
                  maxLength={150}
                  placeholder="Enter your official designation"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading}
                className="rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading
                  ? "Uploading..."
                  : signature
                    ? "Replace Signature"
                    : "Upload Signature"}
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default SignatureSettingsPage;
