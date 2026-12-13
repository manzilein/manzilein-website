import { LocationForm } from "@/components/admin/LocationForm";
import { LocationKindTabs } from "@/components/admin/LocationKindTabs";
import { parseKind } from "@/app/lib/locationConfig";

export default async function CreateLocationPage({
    searchParams,
}: {
    searchParams: Promise<{ type?: string }>;
}) {
    const { type } = await searchParams;
    const kind = parseKind(type);

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <LocationKindTabs kind={kind} basePath="/admin/locations/create" />
            <LocationForm key={kind} kind={kind} />
        </div>
    );
}