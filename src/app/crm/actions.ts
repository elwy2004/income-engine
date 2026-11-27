"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { COOKIE } from "@/lib/auth";
import { fxRates } from "@/lib/config";
import { getDb } from "@/lib/db";
import { pkg } from "@/lib/offer";
import {
  applyAction, createProspect, recordExpense, recordPayment, today, updateProspect, type Action, type StageId,
} from "@/lib/pipeline";
import { requireOwner } from "@/lib/session";
import { expenseSchema, firstError, formToObject, paymentSchema, prospectSchema } from "@/lib/validation";

function back(path: string, err?: string): never {
  revalidatePath("/crm", "layout");
  redirect(err ? `${path}${path.includes("?") ? "&" : "?"}err=${encodeURIComponent(err)}` : path);
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

export async function saveProspect(fd: FormData) {
  await requireOwner();
  const id = Number(fd.get("id") || 0);
  const from = id ? `/crm/prospects/${id}` : "/crm/prospects?new=1";
  const parsed = prospectSchema.safeParse(formToObject(fd));
  if (!parsed.success) back(from, firstError(parsed.error));
  const db = getDb();
  const { stage, ...data } = parsed.data;
  let newId = id;
  try {
    if (id) updateProspect(db, id, data);
    else newId = createProspect(db, { ...data, stage: (stage as StageId | undefined) ?? "qualified" });
  } catch (e) {
    const msg = String((e as Error).message);
    back(from, msg.includes("UNIQUE") ? `${data.business} is already in the CRM.` : msg);
  }
  back(`/crm/prospects/${newId}`);
}

export async function act(fd: FormData) {
  await requireOwner();
  const id = Number(fd.get("id"));
  const type = String(fd.get("type"));
  const from = String(fd.get("from") || `/crm/prospects/${id}`);
  const num = (k: string) => Number(fd.get(k) || 0);
  let a: Action;
  switch (type) {
    case "drafted":
    case "sent":
      a = { type, channel: String(fd.get("channel") ?? "") };
      break;
    case "replied":
      a = { type, note: String(fd.get("note") ?? "") };
      break;
    case "meeting": {
      const date = String(fd.get("date") ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) back(from, "Pick the meeting date.");
      a = { type, date };
      break;
    }
    case "proposal": {
      const p = pkg(String(fd.get("pkg") ?? ""));
      a = { type, pkg: p?.name, value_usd: p?.usd };
      break;
    }
    case "won":
      if (!(num("contract_value_usd") > 0)) back(from, "Enter the agreed price in USD.");
      a = { type, contract_value_usd: num("contract_value_usd"), monthly_value_usd: num("monthly_value_usd") };
      break;
    case "lost":
    case "note":
      a = { type, note: String(fd.get("note") ?? "") } as Action;
      break;
    case "delivered":
    case "optout":
      a = { type };
      break;
    default:
      back(from, "Unknown action");
  }
  try {
    applyAction(getDb(), id, a, today());
  } catch (e) {
    back(from, (e as Error).message);
  }
  back(from);
}

export async function addPayment(fd: FormData) {
  await requireOwner();
  const from = String(fd.get("from") || "/crm/money");
  const raw = formToObject(fd);
  const parsed = paymentSchema.safeParse({ ...raw, prospect_id: raw.prospect_id ? raw.prospect_id : null });
  if (!parsed.success) back(from, firstError(parsed.error));
  try {
    recordPayment(getDb(), parsed.data, fxRates());
  } catch (e) {
    back(from, (e as Error).message);
  }
  back(from);
}

export async function addExpense(fd: FormData) {
  await requireOwner();
  const parsed = expenseSchema.safeParse(formToObject(fd));
  if (!parsed.success) back("/crm/money", firstError(parsed.error));
  try {
    recordExpense(getDb(), parsed.data, fxRates());
  } catch (e) {
    back("/crm/money", (e as Error).message);
  }
  back("/crm/money");
}

export async function deleteRow(fd: FormData) {
  await requireOwner();
  const table = String(fd.get("table"));
  if (table !== "payments" && table !== "expenses") back("/crm/money", "Not allowed");
  getDb().prepare(`DELETE FROM ${table} WHERE id=?`).run(Number(fd.get("id")));
  back("/crm/money");
}
