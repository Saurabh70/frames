"use client";

import { useParams } from "next/navigation";
import { PhotoEditor } from "@/components/admin/photo-editor";
import { PageTitle } from "@/components/admin/ui";

export default function PhotoEditPage() {
  const params = useParams<{ id: string }>();

  return (
    <div>
      <PageTitle title="Edit photograph" />
      <PhotoEditor id={params.id} />
    </div>
  );
}
