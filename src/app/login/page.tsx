import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { checkPassword, COOKIE, cookieOptions, makeToken, throttle } from "@/lib/auth";
import { crmEnabled } from "@/lib/config";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

async function login(fd: FormData) {
  "use server";
  if (!crmEnabled()) notFound();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!throttle(ip)) redirect("/login?e=wait");
  let ok = false;
  try {
    ok = checkPassword(String(fd.get("password") ?? ""));
  } catch {
    redirect("/login?e=config");
  }
  if (!ok) redirect("/login?e=bad");
  (await cookies()).set(COOKIE, makeToken(), cookieOptions);
  redirect("/crm");
}

const MSG: Record<string, string> = {
  bad: "Wrong password.",
  wait: "Too many attempts. Try again in 15 minutes.",
  config: "ADMIN_PASSWORD or SESSION_SECRET isn't set. Copy .env.example to .env.local and fill both in.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (!crmEnabled()) notFound();
  const { e } = await searchParams;
  return (
    <main className="wrap" style={{ maxWidth: 420, paddingTop: 80 }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Income Engine</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Private CRM. Owner only.</p>
      <form action={login} className="card">
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        </div>
        {e && <p className="err" role="alert" style={{ marginBottom: 12 }}>{MSG[e] ?? "Sign-in failed."}</p>}
        <button className="btn accent">Sign in</button>
      </form>
    </main>
  );
}
