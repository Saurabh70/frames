"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, PageTitle } from "@/components/admin/ui";
import {
  useDeleteMessage,
  useMessages,
  useUpdateMessage,
} from "@/lib/admin/api";
import { cn } from "@/lib/utils/cn";

type Filter = "inbox" | "unread" | "archived";

export default function ContactAdminPage() {
  const { data: messages = [], isLoading } = useMessages();
  const update = useUpdateMessage();
  const del = useDeleteMessage();
  const [filter, setFilter] = useState<Filter>("inbox");
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = messages.filter((m) => {
    if (filter === "archived") return m.archived;
    if (filter === "unread") return !m.read && !m.archived;
    return !m.archived;
  });

  const unread = messages.filter((m) => !m.read && !m.archived).length;

  return (
    <div>
      <PageTitle
        title="Contact"
        description={
          unread > 0 ? `${unread} unread message${unread === 1 ? "" : "s"}` : "Inbox"
        }
      />

      <div className="mb-4 flex gap-2">
        {(["inbox", "unread", "archived"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm capitalize",
              filter === f
                ? "bg-neutral-900 text-white"
                : "border border-neutral-300 text-neutral-600",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          Nothing here.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {shown.map((m) => {
            const open = openId === m.id;
            return (
              <div
                key={m.id}
                className={cn(
                  "border-b border-neutral-100 last:border-0",
                  !m.read && !m.archived && "bg-amber-50/50",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(open ? null : m.id);
                    if (!m.read)
                      update.mutate({ id: m.id, patch: { read: true } });
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  {!m.read && !m.archived && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                  )}
                  <span className="w-40 shrink-0 truncate text-sm font-medium text-neutral-900">
                    {m.name}
                  </span>
                  <span className="hidden w-56 shrink-0 truncate text-sm text-neutral-500 sm:block">
                    {m.email}
                  </span>
                  <span className="flex-1 truncate text-sm text-neutral-500">
                    {m.message}
                  </span>
                  <span className="shrink-0 text-xs text-neutral-400">
                    {new Date(m.created_at).toLocaleDateString()}
                  </span>
                </button>

                {open && (
                  <div className="space-y-3 bg-neutral-50 px-4 py-4">
                    <p className="whitespace-pre-line text-sm text-neutral-800">
                      {m.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${m.email}`}
                        className="text-sm font-medium text-neutral-700 underline"
                      >
                        Reply by email
                      </a>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          update.mutate({
                            id: m.id,
                            patch: { read: !m.read },
                          })
                        }
                      >
                        Mark {m.read ? "unread" : "read"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          update.mutate({
                            id: m.id,
                            patch: { archived: !m.archived },
                          })
                        }
                      >
                        {m.archived ? "Unarchive" : "Archive"}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          if (confirm("Delete this message permanently?"))
                            del.mutate(m.id, {
                              onSuccess: () => toast.success("Deleted"),
                            });
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
