"use client";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { ImageDrop } from "./ImageDrop";
import {
  productSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/lib/validations/productSchema";
import apiClient from "@/app/lib/api/axios";
import type { Product } from "@/types/product";

// Convert database date into datetime-local input format
const toDateTimeLocal = (date: Date | string) => {
  const d = new Date(date);
  const offset = d.getTimezoneOffset() * 60000;

  return new Date(d.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

// Empty form values
const empty: ProductFormValues = {
  title: "",
  subtitle: "",
  description: "",
  durationDays: 1,
  packagePrice: 0,

  days: [
    {
      dayNumber: 1,
      description: "",
      image: "",
    },
  ],

  departureDates: [
    {
      startDate: "",
      endDate: "",
      totalSeats: 20,
      availableSeats: 20,
    },
  ],

  inclusions: [
    {
      category: "FOOD",
      title: "",
      description: "",
    },
  ],
};

export function ProductForm({ product }: { product?: Product }) {
  // Initial values for create/edit
  const initial: ProductFormValues = product
    ? {
      title: product.title,
      subtitle: product.subtitle ?? "",
      description: product.description,
      durationDays: product.durationDays,
      packagePrice: Number(product.packagePrice),
      heroUrl: product.heroImage,

      days: product.itineraryDays.map((d) => ({
        dayNumber: d.dayNumber,
        description: d.description,
        image: d.image ?? "",
      })),

      departureDates:
        product.departures?.map((d) => ({
          startDate: toDateTimeLocal(d.startDate),
          endDate: toDateTimeLocal(d.endDate),
          totalSeats: d.totalSeats,
          availableSeats: d.availableSeats,
        })) ?? [],

      inclusions:
        product.inclusions?.map((i) => ({
          category: i.category,
          title: i.title,
          description: i.description,
        })) ?? [],
    }
    : empty;

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: initial,
  });
  // Itinerary field array
  const {
    fields,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "days",
  });

  // Departure dates field array
  const {
    fields: departureFields,
    append: appendDeparture,
    remove: removeDeparture,
  } = useFieldArray({
    control,
    name: "departureDates",
  });

  // Inclusions field array
  const {
    fields: inclusionFields,
    append: appendInclusion,
    remove: removeInclusion,
  } = useFieldArray({
    control,
    name: "inclusions",
  });

  // Temporary submit handler.
  // Backend service integration will be added later.
  const onSubmit = async (data: ProductFormValues) => {
    console.log("Product form values:", data);
    try {
      const formData = new FormData();

      if (!data.heroFile) {
        throw new Error("Please upload a hero image.");
      }

      formData.append("title", data.title);
      formData.append("subtitle", data.subtitle ?? "");
      formData.append("description", data.description);
      formData.append("durationDays", String(data.durationDays));
      formData.append("packagePrice", String(data.packagePrice));

      // Hero image
      formData.append("heroImage", data.heroFile);

      // Itinerary images
      let fileCount = 0;

      const days = data.days.map((d) => {
        let imageIndex: number | null = null;

        if (d.file) {
          formData.append("dayImages", d.file);
          imageIndex = fileCount++;
        }

        return {
          dayNumber: d.dayNumber,
          description: d.description,
          imageIndex,
        };
      });

      // JSON fields
      formData.append("days", JSON.stringify(days));
      formData.append(
        "departureDates",
        JSON.stringify(data.departureDates)
      );
      formData.append(
        "inclusions",
        JSON.stringify(data.inclusions)
      );

      const response = await apiClient.post(
        "/product/addProduct",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (!response) {
        throw new Error("Product creation failed");
      }

      console.log("Product created:", response);

    } catch (error) {
      console.error("Create product error:", error);
    }


  };

  const err = (message?: string) =>
    message ? (
      <p className="mt-1 text-sm text-destructive">{message}</p>
    ) : null;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto max-w-4xl space-y-6"
    >
      {/* BASIC INFORMATION */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="title">Product Title</Label>
            <Input id="title" {...register("title")} />
            {err(errors.title?.message)}
          </div>

          <div>
            <Label htmlFor="durationDays">Duration (days)</Label>
            <Input
              id="durationDays"
              type="number"
              min={1}
              {...register("durationDays", {
                valueAsNumber: true,
              })}
            />
            {err(errors.durationDays?.message)}
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="subtitle">Subtitle</Label>
            <Input id="subtitle" {...register("subtitle")} />
            {err(errors.subtitle?.message)}
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              {...register("description")}
            />
            {err(errors.description?.message)}
          </div>

          {/* PACKAGE PRICE MOVED HERE */}
          <div>
            <Label htmlFor="packagePrice">
              Package Price (₹)
            </Label>

            <Input
              id="packagePrice"
              type="number"
              min={0}
              step="0.01"
              placeholder="Enter package price"
              {...register("packagePrice", {
                valueAsNumber: true,
              })}
            />

            {err(errors.packagePrice?.message)}
          </div>
        </CardContent>
      </Card>

      {/* HERO IMAGE */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Image</CardTitle>
        </CardHeader>

        <CardContent>
          <ImageDrop
            className="h-56"
            file={watch("heroFile") ?? undefined}
            url={watch("heroUrl")}
            onChange={(file) => {
              setValue("heroFile", file);

              if (!file) {
                setValue("heroUrl", "");
              }
            }}
          />

          {err(errors.heroFile?.message)}
        </CardContent>
      </Card>

      {/* ITINERARY */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Itinerary</CardTitle>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({
                dayNumber: fields.length + 1,
                description: "",
                image: "",
              })
            }
          >
            <Plus className="size-4" />
            Add Day
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {fields.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No days yet. Add the first day of the trip.
            </p>
          )}

          {fields.map((field, i) => (
            <div
              key={field.id}
              className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-[1fr_200px]"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Label>Day {i + 1}</Label>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive"
                    aria-label={`Remove day ${i + 1}`}
                    onClick={() => remove(i)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <Textarea
                  rows={3}
                  placeholder="e.g. Arrival at Manali"
                  {...register(`days.${i}.description`)}
                />

                {err(errors.days?.[i]?.description?.message)}
              </div>

              <ImageDrop
                file={watch(`days.${i}.file`)}
                url={watch(`days.${i}.image`)}
                onChange={(file) => {
                  setValue(`days.${i}.file`, file);

                  if (!file) {
                    setValue(`days.${i}.image`, undefined);
                  }
                }}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* DEPARTURE DATES */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Departure Dates & Seats</CardTitle>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendDeparture({
                startDate: "",
                endDate: "",
                totalSeats: 20,
                availableSeats: 20,
              })
            }
          >
            <Plus className="size-4" />
            Add Departure
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {departureFields.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No departures added yet.
            </p>
          )}

          {departureFields.map((field, i) => (
            <div
              key={field.id}
              className="space-y-4 rounded-lg border bg-muted/30 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium">
                  Departure {i + 1}
                </h3>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  onClick={() => removeDeparture(i)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Start Date</Label>
                  <Input
                    type="datetime-local"
                    {...register(`departureDates.${i}.startDate`)}
                  />
                  {err(errors.departureDates?.[i]?.startDate?.message)}
                </div>

                <div>
                  <Label>End Date</Label>
                  <Input
                    type="datetime-local"
                    {...register(`departureDates.${i}.endDate`)}
                  />
                  {err(errors.departureDates?.[i]?.endDate?.message)}
                </div>

                <div>
                  <Label>Total Seats</Label>
                  <Input
                    type="number"
                    min={1}
                    {...register(
                      `departureDates.${i}.totalSeats`,
                      { valueAsNumber: true }
                    )}
                  />
                  {err(errors.departureDates?.[i]?.totalSeats?.message)}
                </div>

                <div>
                  <Label>Available Seats</Label>
                  <Input
                    type="number"
                    min={0}
                    {...register(
                      `departureDates.${i}.availableSeats`,
                      { valueAsNumber: true }
                    )}
                  />
                  {err(errors.departureDates?.[i]?.availableSeats?.message)}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* PACKAGE INCLUSIONS */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Package Inclusions</CardTitle>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendInclusion({
                category: "OTHER",
                title: "",
                description: "",
              })
            }
          >
            <Plus className="size-4" />
            Add Inclusion
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {inclusionFields.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No inclusions added yet.
            </p>
          )}

          {inclusionFields.map((field, i) => (
            <div
              key={field.id}
              className="space-y-4 rounded-lg border bg-muted/30 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium">
                  Inclusion {i + 1}
                </h3>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  onClick={() => removeInclusion(i)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Category</Label>

                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    {...register(`inclusions.${i}.category`)}
                  >
                    <option value="FOOD">Food</option>
                    <option value="TRANSPORT">Transport</option>
                    <option value="TAX">Tax</option>
                    <option value="FEES">Fees</option>
                    <option value="OTHER">Other</option>
                  </select>

                  {err(errors.inclusions?.[i]?.category?.message)}
                </div>

                <div>
                  <Label>Title</Label>

                  <Input
                    placeholder="e.g. Meals Included"
                    {...register(`inclusions.${i}.title`)}
                  />

                  {err(errors.inclusions?.[i]?.title?.message)}
                </div>

                <div className="sm:col-span-2">
                  <Label>Description</Label>

                  <Textarea
                    rows={3}
                    placeholder="Describe what is included in this package..."
                    {...register(`inclusions.${i}.description`)}
                  />

                  {err(errors.inclusions?.[i]?.description?.message)}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* FORM ACTIONS */}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => reset(initial)}
        >
          Reset Form
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="size-4 animate-spin" />
          )}

          {product ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
