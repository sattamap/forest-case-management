
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { getMyCases } from "../../services/case.service";
import { useAuth } from "../../hooks/useAuth";

import type {
  Case,
  CaseUserAssignment,
  CaseUserReference,
} from "../../types/case.types";

function MyCasesPage() {
  const { user } = useAuth();

  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCases = async () => {
      try {
        const result = await getMyCases();

        if (isMounted) {
          setCases(result);
          setError("");
        }
      } catch (err) {
        console.error("Unable to load cases:", err);

        if (isMounted) {
          setError("Unable to load cases. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadCases();

    return () => {
      isMounted = false;
    };
  }, []);

  // Check whether a user reference is populated.
  const isPopulatedUser = (
    assignment: CaseUserAssignment,
  ): assignment is CaseUserReference => {
    return (
      typeof assignment === "object" &&
      assignment !== null &&
      "name" in assignment &&
      "role" in assignment
    );
  };

  // Get the current responsible user.
  const getCurrentHolder = (caseItem: Case): CaseUserAssignment => {
    if (caseItem.status === "closed") {
      return null;
    }

    // A draft belongs to its original Data Entry Officer.
    if (caseItem.status === "draft") {
      return caseItem.createdBy;
    }

    // For submitted, under-review and returned cases,
    // assignedTo identifies the current responsible user.
    return caseItem.assignedTo ?? caseItem.createdBy;
  };

  // Format user roles for display.
  const formatRole = (role: string) => {
    switch (role) {
      case "data_entry":
        return "Data Entry";
      case "moderator":
        return "Moderator";
      case "admin":
        return "Admin";
      case "super_admin":
        return "Super Admin";
      default:
        return role.replaceAll("_", " ");
    }
  };

  // Role badge styling.
  const getRoleClass = (role: string) => {
    switch (role) {
      case "data_entry":
        return "bg-slate-100 text-slate-700";
      case "moderator":
        return "bg-blue-100 text-blue-700";
      case "admin":
        return "bg-purple-100 text-purple-700";
      case "super_admin":
        return "bg-indigo-100 text-indigo-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  // Determine the current workflow level.
  const getCurrentLevel = (caseItem: Case) => {
    if (caseItem.status === "closed") {
      return caseItem.officialApprovalStatus === "forwarded"
        ? "Official Approval"
        : "Completed";
    }

    const currentHolder = getCurrentHolder(caseItem);

    if (isPopulatedUser(currentHolder)) {
      return formatRole(currentHolder.role);
    }

    return caseItem.status === "draft" ? "Data Entry" : "Unknown";
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-slate-100 text-slate-700";
      case "submitted":
        return "bg-blue-100 text-blue-700";
      case "under_review":
        return "bg-amber-100 text-amber-700";
      case "returned":
        return "bg-red-100 text-red-700";
      case "closed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatStatus = (status: string) =>
    status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {user?.role === "data_entry" ? "My Cases" : "Case Management"}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View and manage the cases available to your account.
            </p>
          </div>

          {user?.role === "data_entry" && (
            <Link
              to="/cases/new"
              className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640]"
            >
              + Create New Case
            </Link>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Case Records */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Case Records</h2>

            <p className="mt-1 text-xs text-slate-500">
              {cases.length} case(s) found
            </p>
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading cases...
            </div>
          ) : cases.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-700">No cases found</p>

              <p className="mt-1 text-sm text-slate-500">
                Cases available to your account will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-4">Case ID</th>
                    <th className="whitespace-nowrap px-5 py-4">POR Number</th>
                    <th className="whitespace-nowrap px-5 py-4">Division</th>
                    <th className="whitespace-nowrap px-5 py-4">Status</th>
                    <th className="whitespace-nowrap px-5 py-4">
                      Current Holder
                    </th>
                    <th className="whitespace-nowrap px-5 py-4">
                      Current Level
                    </th>
                    <th className="whitespace-nowrap px-5 py-4">Created</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {cases.map((caseItem) => {
                    const currentHolder = getCurrentHolder(caseItem);

                    const populatedHolder =
                      isPopulatedUser(currentHolder) ? currentHolder : null;

                    const currentLevel = getCurrentLevel(caseItem);

                    return (
                      <tr
                        key={caseItem._id}
                        className="hover:bg-slate-50"
                      >
                        {/* Case ID */}
                        <td className="whitespace-nowrap px-5 py-4 font-medium">
                          <Link
                            to={`/cases/${caseItem._id}`}
                            className="text-green-800 hover:underline"
                          >
                            {caseItem._id.slice(-8).toUpperCase()}
                          </Link>
                        </td>

                        {/* POR Number */}
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {caseItem.formData.officeInformation?.porNumber
                            ? Object.values(
                                caseItem.formData.officeInformation.porNumber,
                              ).join("/")
                            : "—"}
                        </td>

                        {/* Division */}
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {caseItem.formData.officeInformation?.division || "—"}
                        </td>

                        {/* Status */}
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                              caseItem.status,
                            )}`}
                          >
                            {formatStatus(caseItem.status)}
                          </span>
                        </td>

                        {/* Current Holder */}
                        <td className="min-w-40 px-5 py-4">
                          {caseItem.status === "closed" ? (
                            <span className="text-sm text-slate-500">
                              External / Completed
                            </span>
                          ) : populatedHolder ? (
                            <div>
                              <p className="whitespace-nowrap font-medium text-slate-800">
                                {populatedHolder.name}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {formatRole(populatedHolder.role)}
                              </p>
                            </div>
                          ) : typeof currentHolder === "string" ? (
                            <span className="text-slate-600">
                              User details unavailable
                            </span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>

                        {/* Current Level */}
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              caseItem.status === "closed"
                                ? "bg-green-100 text-green-700"
                                : populatedHolder
                                  ? getRoleClass(populatedHolder.role)
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {currentLevel}
                          </span>
                        </td>

                        {/* Created Date */}
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {new Date(caseItem.createdAt).toLocaleDateString(
                            "en-GB",
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default MyCasesPage;
