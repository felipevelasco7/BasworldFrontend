import { CreateDepotForm } from "./_components/create-depot-form";
import { PageHeader } from "@/components/shared/page-header";

export default function CreateDepotPage() {
  return (
    <>
      {/* Overlay dimming — same pattern as products */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      <div className="flex flex-col gap-8">
        <PageHeader
          title="Create Depot"
          description="Define the depot location. Configure availability and pricing in the next step."
        />

        <div className="min-w-0">
          <CreateDepotForm />
        </div>
      </div>
    </>
  );
}
