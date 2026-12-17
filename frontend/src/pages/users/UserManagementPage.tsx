import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import userService from "../../services/user.service";

import type {
  CreateUserInput,
  UpdateUserInput,
  ManagedUser,
  UserListFilters,
  UserReference,
} from "../../types/user.types";

import type { UserRole } from "../../types/auth.types";

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  moderator: "Moderator",
  data_entry: "Data Entry Officer",
};

const getReferenceName = (reference: ManagedUser["adminId"]): string => {
  if (!reference) return "—";

  if (typeof reference === "string") return reference;

  return reference.name;
};

function UserManagementPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters: UserListFilters = {
        page,
        limit: 10,
        ...(roleFilter ? { role: roleFilter as UserRole } : {}),
        ...(statusFilter
          ? { status: statusFilter as "active" | "inactive" }
          : {}),
      };

      const response = await userService.getAllUsers(filters);

      setUsers(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalUsers(response.pagination.total);
      setError("");
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.message ?? "Unable to load users.")
          : "Unable to load users.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, statusFilter]);

  // Fetch users on first render and whenever filters or pagination change.
  // State updates happen after the request resolves, not synchronously
  // inside the effect body.
  useEffect(() => {
    let cancelled = false;

    const filters: UserListFilters = {
      page,
      limit: 10,
      ...(roleFilter ? { role: roleFilter as UserRole } : {}),
      ...(statusFilter
        ? { status: statusFilter as "active" | "inactive" }
        : {}),
    };

    userService
      .getAllUsers(filters)
      .then((response) => {
        if (cancelled) return;

        setUsers(response.data);
        setTotalPages(response.pagination.totalPages);
        setTotalUsers(response.pagination.total);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          axios.isAxiosError(err)
            ? (err.response?.data?.message ?? "Unable to load users.")
            : "Unable to load users.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, roleFilter, statusFilter]);

  const handleRoleFilter = (value: string) => {
    setLoading(true);
    setError("");
    setRoleFilter(value);
    setPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setLoading(true);
    setError("");
    setStatusFilter(value);
    setPage(1);
  };

  const handleUserCreated = async () => {
    setShowCreateModal(false);
    setSuccessMessage("User created successfully.");

    if (page !== 1) {
      setLoading(true);
      setPage(1);
      return;
    }

    await loadUsers();
  };

  const handleUserUpdated = async () => {
    setEditingUser(null);
    setSuccessMessage("User information updated successfully.");
    await loadUsers();
  };

  const handleStatusChange = async (user: ManagedUser) => {
    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} ${user.name}'s account?`,
    );

    if (!confirmed) return;

    setUpdatingStatusId(user._id);
    setError("");
    setSuccessMessage("");

    try {
      await userService.updateUserStatus(user._id, nextStatus);

      setSuccessMessage(
        `${user.name}'s account has been ${nextStatus ? "activated" : "deactivated"} successfully.`,
      );

      await loadUsers();
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.message ?? "Unable to update account status.")
          : "Unable to update account status.",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <Link
              to="/dashboard"
              className="font-medium text-green-800 transition hover:text-green-950 hover:underline"
            >
              Dashboard
            </Link>

            <span className="text-slate-400">/</span>

            <span className="font-medium text-slate-500">User Management</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            User Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, view and manage users across the FCMS hierarchy.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage("");
            setShowCreateModal(true);
          }}
          className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0f3024]"
        >
          + Create New User
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Total matching users</p>
        <p className="mt-2 text-2xl font-bold text-slate-900">{totalUsers}</p>
      </div>

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {successMessage}
        </div>
      )}

      {/* Filters */}
      <section className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="roleFilter"
            className="mb-2 block text-xs font-semibold text-slate-600"
          >
            Filter by Role
          </label>

          <select
            id="roleFilter"
            value={roleFilter}
            onChange={(event) => handleRoleFilter(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-green-700"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="moderator">Moderator</option>
            <option value="data_entry">Data Entry Officer</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>

        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="statusFilter"
            className="mb-2 block text-xs font-semibold text-slate-600"
          >
            Filter by Status
          </label>

          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(event) => handleStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-green-700"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRoleFilter("");
            setStatusFilter("");
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Clear Filters
        </button>
      </section>

      {/* User Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Registered Users</h2>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadUsers();
            }}
            className="text-xs font-semibold text-green-800 hover:text-green-950"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading users...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadUsers();
              }}
              className="mt-4 rounded-lg bg-green-800 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Admin</th>
                  <th className="px-5 py-4">Moderator</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {user.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                        {roleLabels[user.role]}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getReferenceName(user.adminId)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getReferenceName(user.moderatorId)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {user.role !== "super_admin" && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setError("");
                                setSuccessMessage("");
                                setEditingUser(user);
                              }}
                              className="rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-50"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={updatingStatusId === user._id}
                              onClick={() => void handleStatusChange(user)}
                              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                user.isActive
                                  ? "border-red-200 text-red-600 hover:bg-red-50"
                                  : "border-green-200 text-green-700 hover:bg-green-50"
                              }`}
                            >
                              {updatingStatusId === user._id
                                ? "Updating..."
                                : user.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          </>
                        )}

                        {user.role === "super_admin" && (
                          <span className="text-xs text-slate-400">
                            Protected account
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && users.length > 0 && (
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages} · {totalUsers} users
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((previous) => previous - 1);
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((previous) => previous + 1);
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Create User Modal */}
      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleUserCreated}
        />
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onUpdated={handleUserUpdated}
        />
      )}
    </div>
  );
}

interface CreateUserModalProps {
  onClose: () => void;
  onCreated: () => Promise<void>;
}

function CreateUserModal({ onClose, onCreated }: CreateUserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<UserRole, "super_admin"> | "">("");

  const [adminId, setAdminId] = useState("");
  const [moderatorId, setModeratorId] = useState("");

  const [admins, setAdmins] = useState<UserReference[]>([]);
  const [moderators, setModerators] = useState<UserReference[]>([]);

  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (role !== "moderator" && role !== "data_entry") return;

    let cancelled = false;

    const loadAssignments = async () => {
      try {
        if (role === "moderator") {
          const response = await userService.getAllUsers({
            role: "admin",
            status: "active",
            limit: 100,
          });

          if (!cancelled) {
            setAdmins(
              response.data.map((user) => ({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
              })),
            );
          }
        } else {
          const response = await userService.getAllUsers({
            role: "moderator",
            status: "active",
            limit: 100,
          });

          if (!cancelled) {
            setModerators(
              response.data.map((user) => ({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
              })),
            );
          }
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load assignment options.");
        }
      } finally {
        if (!cancelled) {
          setLoadingAssignments(false);
        }
      }
    };

    void loadAssignments();

    return () => {
      cancelled = true;
    };
  }, [role]);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      if (!role) {
        setError("Please select a user role.");
        return;
      }

      const payload: CreateUserInput = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      };

      if (role === "moderator") {
        if (!adminId) {
          setError("Please select an Admin.");
          return;
        }

        payload.adminId = adminId;
      }

      if (role === "data_entry") {
        if (!moderatorId) {
          setError("Please select a Moderator.");
          return;
        }

        payload.moderatorId = moderatorId;
      }

      await userService.createUser(payload);
      await onCreated();
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.message ?? "Unable to create user.")
          : "Unable to create user.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-user-title"
        className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="create-user-title"
              className="text-xl font-bold text-slate-900"
            >
              Create New User
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Add a user to the FCMS hierarchy.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="newUserName"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Full Name
            </label>

            <input
              id="newUserName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              placeholder="Enter full name"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label
              htmlFor="newUserEmail"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Email Address
            </label>

            <input
              id="newUserEmail"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
              placeholder="Enter email address"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label
              htmlFor="newUserPassword"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Initial Password
            </label>

            <input
              id="newUserPassword"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={12}
              maxLength={128}
              required
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />

            <p className="mt-1 text-xs text-slate-400">
              Password must contain at least 12 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="newUserRole"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              User Role
            </label>

            <select
              id="newUserRole"
              value={role}
              onChange={(event) => {
                const nextRole = event.target.value as
                  | Exclude<UserRole, "super_admin">
                  | "";

                setRole(nextRole);
                setLoadingAssignments(
                  nextRole === "moderator" || nextRole === "data_entry",
                );
                setAdminId("");
                setModeratorId("");
                setError("");
              }}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Select a role</option>
              <option value="admin">Admin</option>
              <option value="moderator">Moderator</option>
              <option value="data_entry">Data Entry Officer</option>
            </select>
          </div>

          {role === "moderator" && (
            <div>
              <label
                htmlFor="adminAssignment"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Assign to Admin
              </label>

              <select
                id="adminAssignment"
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
                required
                disabled={loadingAssignments}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingAssignments ? "Loading Admins..." : "Select Admin"}
                </option>

                {admins.map((admin) => (
                  <option key={admin._id} value={admin._id}>
                    {admin.name} — {admin.email}
                  </option>
                ))}
              </select>

              {!loadingAssignments && admins.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No active Admin accounts are available.
                </p>
              )}
            </div>
          )}

          {role === "data_entry" && (
            <div>
              <label
                htmlFor="moderatorAssignment"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Assign to Moderator
              </label>

              <select
                id="moderatorAssignment"
                value={moderatorId}
                onChange={(event) => setModeratorId(event.target.value)}
                required
                disabled={loadingAssignments}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingAssignments
                    ? "Loading Moderators..."
                    : "Select Moderator"}
                </option>

                {moderators.map((moderator) => (
                  <option key={moderator._id} value={moderator._id}>
                    {moderator.name} — {moderator.email}
                  </option>
                ))}
              </select>

              {!loadingAssignments && moderators.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No active Moderator accounts are available.
                </p>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                loadingAssignments ||
                (role === "moderator" && admins.length === 0) ||
                (role === "data_entry" && moderators.length === 0)
              }
              className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0f3024] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating User..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditUserModalProps {
  user: ManagedUser;
  onClose: () => void;
  onUpdated: () => Promise<void>;
}

const getAssignmentId = (reference: ManagedUser["adminId"]): string => {
  if (!reference) return "";
  return typeof reference === "string" ? reference : reference._id;
};

function EditUserModal({ user, onClose, onUpdated }: EditUserModalProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const [adminId, setAdminId] = useState(getAssignmentId(user.adminId));

  const [moderatorId, setModeratorId] = useState(
    getAssignmentId(user.moderatorId),
  );

  const [admins, setAdmins] = useState<UserReference[]>([]);
  const [moderators, setModerators] = useState<UserReference[]>([]);

  const [loadingAssignments, setLoadingAssignments] = useState(
    user.role === "moderator" || user.role === "data_entry",
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user.role !== "moderator" && user.role !== "data_entry") {
      return;
    }

    let cancelled = false;

    const loadAssignments = async () => {
      try {
        if (user.role === "moderator") {
          const response = await userService.getAllUsers({
            role: "admin",
            status: "active",
            limit: 100,
          });

          if (!cancelled) {
            setAdmins(
              response.data.map((item) => ({
                _id: item._id,
                name: item.name,
                email: item.email,
                role: item.role,
              })),
            );
          }
        } else {
          const response = await userService.getAllUsers({
            role: "moderator",
            status: "active",
            limit: 100,
          });

          if (!cancelled) {
            setModerators(
              response.data.map((item) => ({
                _id: item._id,
                name: item.name,
                email: item.email,
                role: item.role,
              })),
            );
          }
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load assignment options.");
        }
      } finally {
        if (!cancelled) {
          setLoadingAssignments(false);
        }
      }
    };

    void loadAssignments();

    return () => {
      cancelled = true;
    };
  }, [user.role]);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const payload: UpdateUserInput = {
        name: name.trim(),
        email: email.trim(),
      };

      if (user.role === "moderator") {
        if (!adminId) {
          setError("Please select an Admin.");
          return;
        }

        payload.adminId = adminId;
      }

      if (user.role === "data_entry") {
        if (!moderatorId) {
          setError("Please select a Moderator.");
          return;
        }

        payload.moderatorId = moderatorId;
      }

      await userService.updateUser(user._id, payload);
      await onUpdated();
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.message ?? "Unable to update user.")
          : "Unable to update user.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="edit-user-title"
              className="text-xl font-bold text-slate-900"
            >
              Edit User
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Update account information and hierarchy assignment.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              User Role
            </label>

            <input
              value={roleLabels[user.role]}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="editUserName"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Full Name
            </label>

            <input
              id="editUserName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label
              htmlFor="editUserEmail"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Email Address
            </label>

            <input
              id="editUserEmail"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {user.role === "moderator" && (
            <div>
              <label
                htmlFor="editAdminAssignment"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Assigned Admin
              </label>

              <select
                id="editAdminAssignment"
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
                required
                disabled={loadingAssignments}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 disabled:bg-slate-100"
              >
                <option value="">Select Admin</option>

                {admins.map((admin) => (
                  <option key={admin._id} value={admin._id}>
                    {admin.name} — {admin.email}
                  </option>
                ))}
              </select>

              {!loadingAssignments && admins.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No active Admin accounts are available.
                </p>
              )}
            </div>
          )}

          {user.role === "data_entry" && (
            <div>
              <label
                htmlFor="editModeratorAssignment"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Assigned Moderator
              </label>

              <select
                id="editModeratorAssignment"
                value={moderatorId}
                onChange={(event) => setModeratorId(event.target.value)}
                required
                disabled={loadingAssignments}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 disabled:bg-slate-100"
              >
                <option value="">Select Moderator</option>

                {moderators.map((moderator) => (
                  <option key={moderator._id} value={moderator._id}>
                    {moderator.name} — {moderator.email}
                  </option>
                ))}
              </select>

              {!loadingAssignments && moderators.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No active Moderator accounts are available.
                </p>
              )}
            </div>
          )}

          {user.role === "admin" && (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
              Admin accounts are automatically associated with the Super Admin.
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingAssignments}
              className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0f3024] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserManagementPage;
