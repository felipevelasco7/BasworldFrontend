import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SETUP_STEPS = [
  {
    step: 1,
    title: "Depot location",
    desc: "You are here — define name, country, and address.",
    active: true,
  },
  {
    step: 2,
    title: "Availability",
    desc: "Assign to products, set stock and offering mode.",
    active: false,
  },
  {
    step: 3,
    title: "Pricing",
    desc: "Set depot-specific pricing and costs.",
    active: false,
  },
];

export function CreateDepotSteps() {
  return (
    <div className="flex w-full flex-col gap-2 lg:w-95 lg:shrink-0">
      <Card className="py-0 shadow-(--shadow-sm)">
        <CardContent className="p-5">
          <p className="text-[12.5px] font-bold text-foreground">What happens next</p>
          <div className="mt-4">
            {SETUP_STEPS.map((item, i) => (
              <div
                key={item.step}
                className={cn(
                  "flex gap-3 py-3",
                  i < SETUP_STEPS.length - 1 && "border-b border-(--border-soft)",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    item.active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground",
                  )}
                >
                  {item.step}
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
