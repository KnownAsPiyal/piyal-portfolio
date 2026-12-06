import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";
import { signOut } from "../actions";
import AdminNav from "@/components/admin/AdminNav";
import "../admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabase) {
    return (
      <main className="login">
        <div className="panel">
          <h1>Supabase isn&apos;t connected</h1>
          <p>Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment, then restart. See the README.</p>
        </div>
      </main>
    );
  }

  const supabase = await createAdminClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="inner">
          <strong>Portfolio admin</strong>
          <AdminNav />
          <span className="spacer" />
          <Link className="btn btn-sm" href="/" target="_blank">
            View site
          </Link>
          <form action={signOut}>
            <button className="btn btn-sm" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="admin-main">
        {isAdmin ? (
          children
        ) : (
          <div className="panel">
            <h2>{user.email} isn&apos;t on the admin list</h2>
            <p className="hint" style={{ margin: 0 }}>
              In Supabase&apos;s SQL editor run: insert into public.admins (email) values (&apos;{user.email}&apos;);
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
