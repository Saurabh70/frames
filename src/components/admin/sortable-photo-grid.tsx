"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import type { AdminPhoto } from "@/lib/admin/api";

function Cell({ photo, position }: { photo: AdminPhoto; position: number }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      {...attributes}
      {...listeners}
      className="relative aspect-square cursor-grab touch-none overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 active:cursor-grabbing"
    >
      <Image
        src={photo.thumbnail_url ?? photo.image_url}
        alt=""
        fill
        sizes="200px"
        className="pointer-events-none object-cover"
      />
      <span className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-neutral-800">
        {position}
      </span>
    </div>
  );
}

export function SortablePhotoGrid({
  photos,
  onReorder,
}: {
  photos: AdminPhoto[];
  onReorder: (orderedIds: string[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldI = photos.findIndex((p) => p.id === active.id);
    const newI = photos.findIndex((p) => p.id === over.id);
    if (oldI === -1 || newI === -1) return;
    onReorder(arrayMove(photos, oldI, newI).map((p) => p.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={photos.map((p) => p.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {photos.map((p, i) => (
            <Cell key={p.id} photo={p} position={i + 1} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
