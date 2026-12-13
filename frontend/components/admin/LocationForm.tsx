"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageDrop } from "./ImageDrop";
import { locationSchema, type LocationFormValues } from "@/app/lib/validations/locationSchema";
import { LOCATION_META, getParentId, type LocationKind } from "@/app/lib/locationConfig";
import { getErrorMessage } from "@/app/lib/api/location";
import { useLocationOptions, useSaveLocation } from "@/hooks/use-locations";
import type { LocationItem } from "@/types/location";

interface Props {
    kind: LocationKind;
    location?: LocationItem; // present = edit mode
}

export function LocationForm({ kind, location }: Props) {
    const router = useRouter();
    const meta = LOCATION_META[kind];
    const parentOptions = useLocationOptions(meta.parent?.kind);
    const save = useSaveLocation(kind, location?.id);
    const backHref = `/admin/locations?type=${kind}`;

    const initial: LocationFormValues = {
        name: location?.name ?? "",
        slug: location?.slug ?? "",
        description: location?.description ?? "",
        parentId: location ? getParentId(kind, location) : "",
        imageFile: undefined,
        imageUrl: location?.image ?? "",
    };

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<LocationFormValues>({
        resolver: zodResolver(locationSchema),
        defaultValues: initial,
    });

    const onSubmit = async (data: LocationFormValues) => {
        if (meta.parent && !data.parentId) {
            setError("parentId", { message: `Please select a ${meta.parent.label.toLowerCase()}.` });
            return;
        }
        console.log(data);

        try {
            // Multipart, like products. Backend field name for the file is "image".
            const formData = new FormData();
            formData.append("name", data.name);
            if (data.slug) formData.append("slug", data.slug); // omitted = auto / unchanged
            formData.append("description", data.description ?? "");
            if (meta.parent) formData.append(meta.parent.field, data.parentId!);
            if (data.imageFile) formData.append("image", data.imageFile);
            console.log(formData);

            await save.mutateAsync(formData);

            toast.success(location ? `${meta.singular} updated` : `${meta.singular} created`);
            router.push(backHref);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    const onInvalid = () => {
        toast.error("Please fix the highlighted fields.");
    };

    const err = (message?: string) =>
        message ? <p className="mt-1 text-sm text-destructive">{message}</p> : null;

    return (
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
            {/* BASIC INFORMATION */}
            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                </CardHeader>

                <CardContent className="grid gap-4 sm:grid-cols-2">
                    {meta.parent && (
                        <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="parentId">{meta.parent.label}</Label>
                            <select
                                id="parentId"
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                value={watch("parentId") ?? ""}
                                onChange={(e) =>
                                    setValue("parentId", e.target.value, { shouldValidate: true })
                                }
                            >
                                <option value="">Select {meta.parent.label.toLowerCase()}</option>
                                {parentOptions.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        {o.name}
                                    </option>
                                ))}
                            </select>
                            {err(errors.parentId?.message)}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="name">{meta.singular} Name</Label>
                        <Input id="name" {...register("name")} />
                        {err(errors.name?.message)}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug — optional</Label>
                        <Input
                            id="slug"
                            placeholder={location ? "" : "Auto-generated from name"}
                            {...register("slug")}
                        />
                        <p className="text-xs text-muted-foreground">
                            Used in page URLs. Changing it changes the public link.
                        </p>
                        {err(errors.slug?.message)}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" rows={4} {...register("description")} />
                        {err(errors.description?.message)}
                    </div>
                </CardContent>
            </Card>

            {/* IMAGE */}
            <Card>
                <CardHeader>
                    <CardTitle>Image</CardTitle>
                </CardHeader>

                <CardContent>
                    <ImageDrop
                        className="h-56"
                        file={watch("imageFile") ?? undefined}
                        url={watch("imageUrl")}
                        onChange={(file) => {
                            setValue("imageFile", file);
                            if (!file) setValue("imageUrl", "");
                        }}
                    />
                </CardContent>
            </Card>

            {/* FORM ACTIONS */}
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => router.push(backHref)}>
                    Cancel
                </Button>
                <Button type="button" variant="outline" onClick={() => reset(initial)}>
                    Reset Form
                </Button>

                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                    {location ? "Save Changes" : `Create ${meta.singular}`}
                </Button>
            </div>
        </form>
    );
}