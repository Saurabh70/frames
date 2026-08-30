"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { SignOutButton } from "./sign-out-button";

const NAV = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/contact", label: "Contact" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive(item.href, item.exact)
              ? "bg-neutral-900 text-white"
              : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-[100rem]">
      {/* sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-neutral-200 bg-white p-5 md:flex">
        <div className="px-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
            Saurabh
          </p>
          <p className="text-sm font-semibold text-neutral-900">Studio CMS</p>
        </div>
        <div className="mt-6 flex-1">{nav}</div>
        <div className="border-t border-neutral-200 pt-4">
          <p className="truncate px-3 text-xs text-neutral-400">{email}</p>
          <div className="mt-2 flex items-center justify-between px-3">
            <Link
              href="/"
              target="_blank"
              className="text-sm text-neutral-500 hover:text-neutral-900"
            >
              View site ↗
            </Link>
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 md:hidden">
          <p className="text-sm font-semibold text-neutral-900">Studio CMS</p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
          >
            {open ? "Close" : "Menu"}
          </button>
        </header>
        {open && (
          <div className="border-b border-neutral-200 bg-white p-4 md:hidden">
            {nav}
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4">
              <Link href="/" target="_blank" className="text-sm text-neutral-500">
                View site ↗
              </Link>
              <SignOutButton />
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
