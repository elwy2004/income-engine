import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { COOKIE, verifyToken } from "./auth";
import { crmEnabled } from "./config";

/** Call at the top of every CRM page and server action. */
export async function requireOwner() {
  if (!crmEnabled()) notFound();
  const jar = await cookies();
  if (!verifyToken(jar.get(COOKIE)?.value)) redirect("/login");
}
