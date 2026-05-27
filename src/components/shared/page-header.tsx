import type { ReactNode } from "react";

/**
 * PageHeader
 *
 * Top-of-page title block used on every list/management page.
 *
 * Props:
 *   title       — bold h1 page title (required)
 *   description — subtitle shown below the title (optional)
 *   actions     — right-aligned slot, typically a "Create X" Button (optional)
 *
 * Usage:
 *   <PageHeader
 *     title="Products"
 *     description="Create and manage cross-sell products."
 *     actions={<Button onClick={...}>Create Product</Button>}
 *   />
 *
 * Used by:
 *   - src/app/products/page.tsx
 *   - src/app/availability/page.tsx
 *   - src/app/depots/page.tsx
 *   - src/components/shared/step-completed-panel.tsx
 */
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex w-full items-start justify-between">
      <div>
        <h1 className="text-[22px] font-bold leading-tight tracking-[-0.44px] text-foreground">
          {title}
        </h1>
        {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
      </div>
      {actions && (
        <div className="flex items-center gap-2 [&_button]:cursor-pointer [&_button:hover]:opacity-90">
          {actions}
        </div>
      )}
    </div>
  );
}
