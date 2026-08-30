"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await createClient().auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
      className={cn(
        "text-sm text-neutral-500 transition-colors hover:text-neutral-900 disabled:opacity-50",
        className,
      )}
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
