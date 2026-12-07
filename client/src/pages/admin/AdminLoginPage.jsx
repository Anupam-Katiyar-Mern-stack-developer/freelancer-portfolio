import { useState } from "react";
import { loginAdmin } from "../../store/thunks/auth.thunks.js";
import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import Logo from "../../components/common/Logo.jsx";
import useReduxAction from "../../hooks/useReduxAction.js";
import { AdminButton, FormField, Alert } from "../../components/common/admin/index.js";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const action = useReduxAction("auth", loginAdmin);
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  async function submit(event) {
    event.preventDefault();
    const result = await action.execute(credentials);
    if (result.ok) {
      sessionStorage.setItem("anukode_admin_token", result.data.token);
      sessionStorage.setItem("anukode_admin", JSON.stringify(result.data.admin));
      const destination = location.state?.from;
      navigate(destination === "/admin" || destination?.startsWith("/admin/") && !destination.startsWith("/admin/login") ? destination : "/admin", { replace: true });
    }
  }

  return <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-12">
    <div className="w-full max-w-md">
      <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40 sm:p-9">
        <Logo className="h-12 w-auto" />
        <h1 className="mt-8 text-3xl font-black tracking-tight text-[#071633]">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to manage your portfolio and client workspace.</p>
        <fieldset disabled={action.loading} className="mt-7 space-y-5">
          <FormField label="Email address" type="email" autoComplete="username" required value={credentials.email} onChange={event => setCredentials(previous => ({ ...previous, email: event.target.value }))} />
          <FormField label="Password" type="password" autoComplete="current-password" required value={credentials.password} onChange={event => setCredentials(previous => ({ ...previous, password: event.target.value }))} />
        </fieldset>
        <Alert className="mt-5">{action.error}</Alert>
        <AdminButton type="submit" className="mt-6 w-full" loading={action.loading}>{action.loading ? "Signing in…" : "Sign in"}</AdminButton>
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400"><ShieldCheck size={15} />Authorized administrators only</p>
      </form>
      <a href="/" className="mt-6 block text-center text-sm font-semibold text-slate-500 hover:text-blue-600">← Back to portfolio</a>
    </div>
  </main>;
}
