import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { createClient } from "@/lib/supabase/server";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-sm rounded-xl border border-neutral-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-neutral-900">
            Not authorised
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            {user.email} is signed in but isn&rsquo;t a CMS admin. Run{" "}
            <code className="rounded bg-neutral-100 px-1">npm run seed</code> with
            this email in <code className="rounded bg-neutral-100 px-1">ADMIN_EMAIL</code>,
            or add a row to <code>admin_profiles</code>.
          </p>
          <div className="mt-5 flex items-center justify-center gap-4">
            <SignOutButton />
            <Link href="/" className="text-sm text-neutral-500">
              View site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell email={user.email ?? ""}>{children}</AdminShell>;
}
