import Link from "next/link";
import { cn } from "@/lib/utils";
import { LOCATION_KINDS, LOCATION_META, type LocationKind } from "@/app/lib/locationConfig";

// States | Cities | Tourist spots switcher. Plain links, so it works in server pages too.
export function LocationKindTabs({
    kind,
    basePath,
}: {
    kind: LocationKind;
    basePath: string;
}) {
    return (
        <div className="inline-flex gap-1 rounded-lg border bg-card p-1" role="tablist">
            {LOCATION_KINDS.map((k) => (
                <Link
                    key={k}
                    href={`${basePath}?type=${k}`}
                    role="tab"
                    aria-selected={k === kind}
                    className={cn(
                        "rounded-md px-3 py-1.5 text-sm transition-colors",
                        k === kind
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                >
                    {LOCATION_META[k].plural}
                </Link>
            ))}
        </div>
    );
}