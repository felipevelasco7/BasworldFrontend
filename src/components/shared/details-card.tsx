"use client";

import type { ReactNode } from "react";
import { PenLine, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DetailsCardProps {
  title: ReactNode;
  badge?: ReactNode;
  onEdit?: () => void;
  onClose?: () => void;
  children: ReactNode;
}

export function DetailsCard({ title, badge, onEdit, onClose, children }: DetailsCardProps) {
  return (
    <Card>
      <div className="flex flex-row items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] font-semibold text-foreground">{title}</h2>
          {badge}
        </div>
        <div>
          {onEdit && (
            <Button size="icon" variant="ghost" aria-label="Edit" onClick={onEdit}>
              <PenLine />
            </Button>
          )}
          {onClose && (
            <Button size="icon" variant="ghost" aria-label="Close" onClick={onClose}>
              <X />
            </Button>
          )}
        </div>
      </div>
      <div className="px-6 py-2">{children}</div>
    </Card>
  );
}

interface DetailsCardRowProps {
  label: string;
  children: ReactNode;
  last?: boolean;
}

export function DetailsCardRow({ label, children, last = false }: DetailsCardRowProps) {
  return (
    <div
      className={`flex items-center justify-between py-3 ${!last ? "border-b border-border" : ""}`}
    >
      <p className="text-[13px] font-bold text-foreground">{label}</p>
      <div className="text-[13px] text-foreground">{children}</div>
    </div>
  );
}
