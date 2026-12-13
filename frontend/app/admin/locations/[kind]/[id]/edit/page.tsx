"use client";
import { notFound, useParams } from "next/navigation";
import { LocationForm } from "@/components/admin/LocationForm";
import { LocationsState } from "@/components/admin/LocationsState";
import { useLocation } from "@/hooks/use-locations";
import { isLocationKind, type LocationKind } from "@/app/lib/locationConfig";

function EditLocation({ kind, id }: { kind: LocationKind; id: string }) {
    const { location, loading, error, reload } = useLocation(kind, id);

    return (
        <div className="mx-auto max-w-4xl">
            <LocationsState
                loading={loading}
                error={error}
                empty={!location}
                retry={reload}
                emptyText="Location not found."
            >
                {location && <LocationForm key={location.id} kind={kind} location={location} />}
            </LocationsState>
        </div>
    );
}

export default function EditLocationPage() {
    const { kind, id } = useParams<{ kind: string; id: string }>();
    if (!isLocationKind(kind)) notFound();
    return <EditLocation kind={kind} id={id} />;
}