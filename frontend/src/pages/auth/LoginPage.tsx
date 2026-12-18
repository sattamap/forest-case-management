import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      await login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e5e9eb] px-4 py-8 sm:px-8">
      {/* Main Login Card */}
      <div className="grid w-full max-w-6xl overflow-hidden bg-white shadow-2xl shadow-slate-900/10 md:min-h-[620px] md:grid-cols-2">
        {/* Left: Login Form */}
        <section className="flex items-center justify-center px-7 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            {/* Brand */}
            <div className="mb-10">
              <div className="flex items-center gap-2">
                <span className="text-3xl text-green-900">🌲</span>
                <span className="text-2xl font-bold tracking-tight text-slate-950">
                  FCMS
                </span>
              </div>

              <p className="mt-1 text-xs tracking-wide text-slate-500">
                FOREST CASE MANAGEMENT SYSTEM
              </p>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Login to FCMS
              </h1>

              <p className="mt-3 text-sm text-slate-500">
                Please enter your login information.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full rounded-lg border border-transparent bg-[#f3f4f5] px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-800 focus:bg-white focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-transparent bg-[#f3f4f5] px-4 py-3.5 pr-16 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-800 focus:bg-white focus:ring-2 focus:ring-green-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute inset-y-0 right-4 text-xs font-semibold text-green-800"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-[#173d30] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0f3024] focus:outline-none focus:ring-4 focus:ring-green-800/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-12 border-t border-slate-100 pt-5">
              <p className="text-xs font-medium text-slate-600">
                Department of Forest, Bangladesh
              </p>

              <p className="mt-2 text-[11px] text-slate-400">
                Government of the People's Republic of Bangladesh
              </p>

              <p className="mt-3 text-[11px] text-slate-400">
                Authorized access only
              </p>

              <p className="mt-5 text-[11px] text-slate-400">
                Developed by{" "}
                <a
                  href="https://sattam-portfolio.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-green-800 underline-offset-2 transition hover:text-green-950 hover:underline"
                >
                  Sattam
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Right: Forest Image */}
        <section className="relative hidden min-h-[620px] overflow-hidden bg-green-950 md:block">
          <img
            src="/images/forest-login.jpg"
            alt="Beautiful green forest landscape"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-green-950/65 via-transparent to-green-950/10" />

          {/* Image Branding */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-10 text-white lg:p-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md">
              <span>🌲</span>
              <span>FCMS</span>
            </div>

            <h2 className="max-w-md text-3xl font-bold leading-tight lg:text-4xl">
              Protecting Forests.
              <br />
              Preserving Our Future.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-white/80">
              A digital platform for efficient forest case management and
              administrative coordination.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
