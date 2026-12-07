import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// Where the password-reset email link lands: turn it into a signed-in session, then let them pick a new password.
// It lives under /admin/login so the proxy lets signed-out visitors through.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const supabase = await createAdminClient();

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
      : { error: new Error(url.searchParams.get("error_description") || "missing code") };

  if (error) {
    const message = /verifier/i.test(error.message)
      ? "Open the reset link in the same browser you requested it from, or send a new one."
      : "That reset link is invalid or has expired. Send a new one.";
    return NextResponse.redirect(new URL(`/admin/login/reset?error=${encodeURIComponent(message)}`, url.origin));
  }
  return NextResponse.redirect(new URL("/admin/password", url.origin));
}
