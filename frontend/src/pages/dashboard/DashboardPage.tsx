
import { useAuth } from "../../hooks/useAuth";
import DashboardLayout from "../../components/layout/DashboardLayout";
import type { UserRole } from "../../types/auth.types";

const dashboardContent: Record<
  UserRole,
  { title: string; description: string }
> = {
  super_admin: {
    title: "Super Admin Dashboard",
    description:
      "Manage the FCMS platform, users, administrative hierarchy and overall case activities.",
  },
  admin: {
    title: "Admin Dashboard",
    description:
      "Monitor your administrative hierarchy and manage forest cases under your authority.",
  },
  moderator: {
    title: "Moderator Dashboard",
    description:
      "Review assigned forest cases and supervise your Data Entry Officers.",
  },
  data_entry: {
    title: "Data Entry Dashboard",
    description:
      "Create, update and submit Forest Offence Reports (POR) for review.",
  },
};

function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const content = dashboardContent[user.role];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm font-medium text-green-800">
            Dashboard / Overview
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {content.title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            {content.description}
          </p>
        </div>

        {/* Welcome Card */}
        <section className="overflow-hidden rounded-2xl bg-[#173d30] p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm font-medium text-green-200">
            Welcome back
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            {user.name}
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-green-100/80">
            You are successfully logged in to the Forest Case Management
            System. Your dashboard provides access to the functions
            assigned to your account.
          </p>
        </section>

        {/* Initial Dashboard Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Account Name</p>
            <h3 className="mt-3 text-lg font-bold text-slate-800">
              {user.name}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Account Role</p>
            <h3 className="mt-3 text-lg font-bold capitalize text-green-800">
              {user.role.replace("_", " ")}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:col-span-2 xl:col-span-1">
            <p className="text-sm text-slate-500">Account Status</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <h3 className="text-lg font-bold text-green-800">
                Authenticated
              </h3>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}

export default DashboardPage;
