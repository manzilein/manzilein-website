"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/app/lib/api/location";
import { useDeleteLocation } from "@/hooks/use-locations";
import { LOCATION_META, type LocationKind } from "@/app/lib/locationConfig";
import type { LocationItem } from "@/types/location";

const HINT: Record<LocationKind, string> = {
    states: "A state can only be deleted once it has no cities.",
    cities: "A city can only be deleted once it has no tourist spots.",
    "tourist-spots": "It will also be removed from any products that include it.",
};

interface Props {
    kind: LocationKind;
    target: LocationItem | null;
    onClose: () => void;
}

export function DeleteLocationDialog({ kind, target, onClose }: Props) {
    const [error, setError] = useState<string>();
    const del = useDeleteLocation(kind);
    const singular = LOCATION_META[kind].singular.toLowerCase();

    const close = () => {
        if (del.isPending) return;
        setError(undefined);
        onClose();
    };

    const handleDelete = () => {
        if (!target) return;
        setError(undefined);
        del.mutate(target.id, {
            onSuccess: onClose,
            // e.g. 409 when the state still has cities: keep the dialog open and say why
            onError: (e) => setError(getErrorMessage(e)),
        });
    };

    return (
        <AlertDialog open={!!target} onOpenChange={(open) => !open && close()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete this {singular}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently removes the {singular}. {HINT[kind]} This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {target && (
                    <div className="flex items-center gap-3 rounded-lg border p-3">
                        {target.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={target.image} alt={target.name} className="size-14 rounded-md object-cover" />
                        )}
                        <p className="font-medium">{target.name}</p>
                    </div>
                )}

                {error && (
                    <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
                )}

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={del.isPending}>Cancel</AlertDialogCancel>
                    <Button variant="destructive" disabled={del.isPending} onClick={handleDelete}>
                        {del.isPending && <Loader2 className="size-4 animate-spin" />}
                        Delete {singular}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}