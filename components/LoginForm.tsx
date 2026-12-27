"use client";

import { getSession, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

/** Only same-site paths are allowed, so the link cannot send people to another site. */
const safePath = (path: string | null) => (path && /^\/(?![/\\])/.test(path) ? path : null);

export default function LoginForm() {
  const callbackUrl = safePath(useSearchParams().get("callbackUrl"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false,
    });
    if (!result?.ok) {
      setBusy(false);
      setError(
        result?.error === "CredentialsSignin"
          ? "Wrong username or password."
          : "The login service is not reachable. Please try again shortly.",
      );
      return;
    }
    const session = await getSession();
    // A full page load: the router may have cached the logged-out redirect from /dashboard to /login.
    window.location.assign(callbackUrl ?? (session?.user.role === "staff" ? "/staff" : "/dashboard"));
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-5">
      <label>
        <span className="label">Username</span>
        <input name="username" required autoComplete="username" className="field" />
      </label>
      <label>
        <span className="label">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {error && <p role="alert" className="font-bold text-stop">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
