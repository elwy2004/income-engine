import type { Metadata } from "next";
import { requireOwner } from "@/lib/session";
import { logout } from "./actions";

export const metadata: Metadata = { title: "CRM", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <div className="crm">
      <div className="wrap crm-top">
        <strong style={{ fontFamily: "var(--display)", fontSize: 18 }}>Income Engine</strong>
        <nav className="crm-nav" aria-label="CRM">
          <a href="/crm">Today</a>
          <a href="/crm/prospects">Prospects</a>
          <a href="/crm/prospects?new=1#add">+ Add</a>
          <a href="/crm/money">Money</a>
          <a href="/" target="_blank">Public site ↗</a>
        </nav>
        <form action={logout}>
          <button className="btn ghost sm">Sign out</button>
        </form>
      </div>
      <div className="wrap" style={{ paddingBottom: 80 }}>{children}</div>
    </div>
  );
}
