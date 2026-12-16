"use client";
import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { ImageDrop } from "./ImageDrop";
import {
  LocationPicker,
  ensurePrimary,
  type SelectedLocation,
} from "./locationPeaker";
import {
  productSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/lib/validations/productSchema";
import apiClient from "@/app/lib/api/axios";
import type { Product } from "@/types/product";

// Gallery slider photos: 3 required + 1 optional
const GALLERY_SLOTS = [0, 1, 2, 3];
const MIN_GALLERY_PHOTOS = 3;

// Location list endpoints (mounted under /location). Rows used here:
//   states: { id, name }   cities: { id, name, stateId }   spots: { id, name, cityId }
const LOCATION_ENDPOINTS = {
  states: "/location/states",
  cities: "/location/cities",
  touristSpots: "/location/tourist-spots",
} as const;

interface StateRow { id: string; name: string }
interface CityRow { id: string; name: string; stateId: string }
interface SpotRow { id: string; name: string; cityId: string }

// The list endpoints are paginated ({ data, meta: { page, totalPages } }),
// so keep requesting pages until everything is loaded for the pickers.
const fetchList = async <T,>(url: string): Promise<T[]> => {
  const all: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const res = await apiClient.get(url, { params: { page, limit: 100 } });
    const body = res.data;
    all.push(...((Array.isArray(body) ? body : body?.data ?? []) as T[]));
    totalPages = body?.meta?.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages);

  return all;
};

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
  offerPrice: undefined,

  gallery: GALLERY_SLOTS.map(() => ({ image: "" })),

  days: [],
  departureDates: [],
  inclusions: [],
};

// Turn any error into a readable message.
// Backend responds with { error } (create / validation) or { message } (update).
const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    // Server replied with an error (validation 400, server 500, ...)
    const serverMessage =
      error.response?.data?.error ?? error.response?.data?.message;
    if (serverMessage) return serverMessage;

    // Request was sent but no response came back (server down / no internet)
    if (!error.response) {
      return "Cannot reach the server. Please check your connection.";
    }

    if (error.response.status === 413) {
      return "Images are too large. Please upload smaller files.";
    }
    return "Something went wrong. Please try again.";
  }

  // Client-side errors thrown in onSubmit (missing hero image, etc.)
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
};

export function ProductForm({ product }: { product?: Product }) {
  const isEdit = !!product;

  // Existing gallery URLs (edit mode)
  const existingGallery = [
    product?.gallery?.photo1,
    product?.gallery?.photo2,
    product?.gallery?.photo3,
    product?.gallery?.photo4,
  ];

  // Initial values for create/edit
  const initial: ProductFormValues = product
    ? {
      title: product.title,
      subtitle: product.subtitle ?? "",
      description: product.description,
      durationDays: product.durationDays,
      packagePrice: Number(product.packagePrice),
      offerPrice: product.offerPrice != null ? Number(product.offerPrice) : undefined,
      heroUrl: product.heroImage,

      gallery: GALLERY_SLOTS.map((i) => ({
        image: existingGallery[i] ?? "",
      })),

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

  // ---------- Quick getaway + locations (kept outside the zod form) ----------
  // Backend sends flat lists already sorted by `order`:
  //   product.states / cities = { id, name, ..., isPrimary }, touristSpots = { id, name, ... }
  const initialQuickGetaway = product?.isQuickGetaway ?? false;
  const initialStates: SelectedLocation[] = (product?.states ?? []).map((s) => ({
    id: s.id,
    isPrimary: s.isPrimary,
  }));
  const initialCities: SelectedLocation[] = (product?.cities ?? []).map((c) => ({
    id: c.id,
    isPrimary: c.isPrimary,
  }));
  const initialSpots: SelectedLocation[] = (product?.touristSpots ?? []).map((t) => ({
    id: t.id,
    isPrimary: false,
  }));

  const [isQuickGetaway, setIsQuickGetaway] = useState(initialQuickGetaway);
  const [states, setStates] = useState<SelectedLocation[]>(initialStates);
  const [cities, setCities] = useState<SelectedLocation[]>(initialCities);
  const [spots, setSpots] = useState<SelectedLocation[]>(initialSpots);

  const statesQuery = useQuery({
    queryKey: ["locations", "states"],
    queryFn: () => fetchList<StateRow>(LOCATION_ENDPOINTS.states),
  });
  const citiesQuery = useQuery({
    queryKey: ["locations", "cities"],
    queryFn: () => fetchList<CityRow>(LOCATION_ENDPOINTS.cities),
  });
  const spotsQuery = useQuery({
    queryKey: ["locations", "touristSpots"],
    queryFn: () => fetchList<SpotRow>(LOCATION_ENDPOINTS.touristSpots),
  });

  const allStates = statesQuery.data ?? [];
  const allCities = citiesQuery.data ?? [];
  const allSpots = spotsQuery.data ?? [];
  const locationsLoading =
    statesQuery.isLoading || citiesQuery.isLoading || spotsQuery.isLoading;

  const stateName = new Map(allStates.map((s) => [s.id, s.name]));
  const cityById = new Map(allCities.map((c) => [c.id, c]));
  const spotById = new Map(allSpots.map((s) => [s.id, s]));

  // Backend rule: every city must belong to a selected state and every
  // tourist spot to a selected city, so options narrow down step by step.
  const selectedStateIds = new Set(states.map((s) => s.id));
  const selectedCityIds = new Set(cities.map((c) => c.id));

  const stateOptions = allStates.map((s) => ({ id: s.id, name: s.name }));
  const cityOptions = allCities
    .filter((c) => selectedStateIds.has(c.stateId))
    .map((c) => ({ id: c.id, name: c.name, hint: stateName.get(c.stateId) }));
  const spotOptions = allSpots
    .filter((s) => selectedCityIds.has(s.cityId))
    .map((s) => ({
      id: s.id,
      name: s.name,
      hint: cityById.get(s.cityId)?.name,
    }));

  // Removing a state also drops its cities, and removing a city drops its spots
  const changeStates = (next: SelectedLocation[]) => {
    const stateIds = new Set(next.map((s) => s.id));
    const nextCities = ensurePrimary(
      cities.filter((c) => {
        const row = cityById.get(c.id);
        return !!row && stateIds.has(row.stateId);
      })
    );
    setStates(next);
    setCities(nextCities);
    changeSpotsFor(nextCities);
  };

  const changeCities = (next: SelectedLocation[]) => {
    setCities(next);
    changeSpotsFor(next);
  };

  const changeSpotsFor = (cityList: SelectedLocation[]) => {
    const cityIds = new Set(cityList.map((c) => c.id));
    setSpots((prev) =>
      prev.filter((s) => {
        const row = spotById.get(s.id);
        return !!row && cityIds.has(row.cityId);
      })
    );
  };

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

  const onSubmit = async (data: ProductFormValues) => {
    try {
      const formData = new FormData();

      // Hero is only mandatory when creating; on edit the old one is kept
      if (!isEdit && !data.heroFile) {
        throw new Error("Please upload a hero image.");
      }

      // Gallery photos (3 or 4) for the auto-sliding product card
      const galleryFiles = data.gallery
        .map((g) => g.file)
        .filter((f): f is File => f instanceof File);

      if (!isEdit && galleryFiles.length < MIN_GALLERY_PHOTOS) {
        throw new Error("Please upload at least 3 gallery photos.");
      }
      // On edit, new gallery files REPLACE the whole gallery, so a partial set is not allowed
      if (isEdit && galleryFiles.length > 0 && galleryFiles.length < MIN_GALLERY_PHOTOS) {
        throw new Error(
          "To change the gallery, upload at least 3 new photos (they replace all existing ones)."
        );
      }

      formData.append("title", data.title);
      formData.append("subtitle", data.subtitle ?? "");
      formData.append("description", data.description);
      formData.append("durationDays", String(data.durationDays));
      formData.append("packagePrice", String(data.packagePrice));
      // Empty string tells the update endpoint to clear the offer
      formData.append(
        "offerPrice",
        data.offerPrice != null ? String(data.offerPrice) : ""
      );
      formData.append("isQuickGetaway", String(isQuickGetaway));

      // Hero image
      if (data.heroFile) {
        formData.append("heroImage", data.heroFile);
      }

      // Gallery images (field name must match backend: galleryImages)
      galleryFiles.forEach((file) => {
        formData.append("galleryImages", file);
      });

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
          // update only: keep this already-uploaded image when no new file was picked
          ...(isEdit && !d.file ? { existingImage: d.image || null } : {}),
        };
      });

      // JSON fields
      formData.append("days", JSON.stringify(days));
      formData.append("departureDates", JSON.stringify(data.departureDates));
      formData.append("inclusions", JSON.stringify(data.inclusions));

      // Locations: array position = display order. Always sent, so on edit
      // an empty list clears that location type.
      formData.append(
        "states",
        JSON.stringify(ensurePrimary(states).map(({ id, isPrimary }) => ({ id, isPrimary })))
      );
      formData.append(
        "cities",
        JSON.stringify(ensurePrimary(cities).map(({ id, isPrimary }) => ({ id, isPrimary })))
      );
      formData.append(
        "touristSpots",
        JSON.stringify(spots.map(({ id }) => ({ id })))
      );

      const config = { headers: { "Content-Type": "multipart/form-data" } };

      // TODO: adjust the update URL/method to match your router
      if (isEdit) {
        await apiClient.patch(`/product/${product.id}`, formData, config);
      } else {
        await apiClient.post("/product/", formData, config);
      }

      toast.success(isEdit ? "Product updated" : "Product created");
    } catch (error) {
      console.error("Save product error:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // Called when zod validation fails (before any API request)
  const onInvalid = () => {
    toast.error("Please fix the highlighted fields.");
  };

  const err = (message?: string) =>
    message ? (
      <p className="mt-1 text-sm text-destructive">{message}</p>
    ) : null;

  const handleReset = () => {
    reset(initial);
    setIsQuickGetaway(initialQuickGetaway);
    setStates(initialStates);
    setCities(initialCities);
    setSpots(initialSpots);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      className="mx-auto max-w-4xl space-y-6"
    >
      {/* BASIC INFORMATION */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="title">Product Title</Label>
            <Input id="title" {...register("title")} />
            {err(errors.title?.message)}
          </div>

          <div className="space-y-2">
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

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="subtitle">Subtitle</Label>
            <Input id="subtitle" {...register("subtitle")} />
            {err(errors.subtitle?.message)}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              {...register("description")}
            />
            {err(errors.description?.message)}
          </div>

          {/* PACKAGE PRICE */}
          <div className="space-y-2">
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

          {/* OFFER PRICE */}
          <div className="space-y-2">
            <Label htmlFor="offerPrice">Offer Price (₹) — optional</Label>

            <Input
              id="offerPrice"
              type="number"
              min={0}
              step="0.01"
              placeholder="Discounted price"
              {...register("offerPrice", {
                // empty box = no offer (instead of NaN)
                setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)),
              })}
            />

            {watch("offerPrice") != null &&
              Number(watch("packagePrice")) > Number(watch("offerPrice")) && (
                <p className="text-xs text-muted-foreground">
                  {Math.round(
                    (1 - Number(watch("offerPrice")) / Number(watch("packagePrice"))) * 100
                  )}
                  % off
                </p>
              )}

            {err(errors.offerPrice?.message)}
          </div>

          {/* QUICK GETAWAY */}
          <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-2">
            <div>
              <Label htmlFor="isQuickGetaway">Quick getaway</Label>
              <p className="text-sm text-muted-foreground">
                Show this product in the &quot;Quick getaways&quot; section.
              </p>
            </div>
            <Switch
              id="isQuickGetaway"
              checked={isQuickGetaway}
              onCheckedChange={setIsQuickGetaway}
            />
          </div>
        </CardContent>
      </Card>

      {/* LOCATIONS */}
      <Card>
        <CardHeader>
          <CardTitle>Locations</CardTitle>
          <p className="text-sm text-muted-foreground">
            Pick states first, then cities in those states, then tourist spots in
            those cities. The order you select them is the display order; mark one
            state and one city as primary.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>States</Label>
            <LocationPicker
              allowPrimary
              loading={locationsLoading}
              options={stateOptions}
              value={states}
              onChange={changeStates}
              emptyText="No states found."
            />
          </div>

          <div className="space-y-2">
            <Label>Cities</Label>
            <LocationPicker
              allowPrimary
              loading={locationsLoading}
              options={cityOptions}
              value={cities}
              onChange={changeCities}
              emptyText="Select a state to see its cities."
            />
          </div>

          <div className="space-y-2">
            <Label>Tourist spots</Label>
            <LocationPicker
              loading={locationsLoading}
              options={spotOptions}
              value={spots}
              onChange={setSpots}
              emptyText="Select a city to see its tourist spots."
            />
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

      {/* GALLERY PHOTOS (product card slider) */}
      <Card>
        <CardHeader>
          <CardTitle>Gallery Photos</CardTitle>
          <p className="text-sm text-muted-foreground">
            These slide automatically on the product card. Upload 3
            photos (4th is optional).
            {isEdit &&
              " Existing photos are kept unless you upload new ones — then upload at least 3, as they replace the whole gallery."}
          </p>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {GALLERY_SLOTS.map((i) => (
              <div key={i}>
                <Label className="mb-2 block">
                  Photo {i + 1}
                  {i >= MIN_GALLERY_PHOTOS ? " (optional)" : " *"}
                </Label>

                <ImageDrop
                  className="h-40"
                  file={watch(`gallery.${i}.file`) ?? undefined}
                  url={watch(`gallery.${i}.image`)}
                  onChange={(file) => {
                    setValue(`gallery.${i}.file`, file, {
                      shouldValidate: true,
                    });

                    if (!file) {
                      setValue(`gallery.${i}.image`, "");
                    }
                  }}
                />

                {err(errors.gallery?.[i]?.file?.message)}
              </div>
            ))}
          </div>

          {err(errors.gallery?.message)}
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
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="datetime-local"
                    {...register(`departureDates.${i}.startDate`)}
                  />
                  {err(errors.departureDates?.[i]?.startDate?.message)}
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="datetime-local"
                    {...register(`departureDates.${i}.endDate`)}
                  />
                  {err(errors.departureDates?.[i]?.endDate?.message)}
                </div>

                <div className="space-y-2">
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

                <div className="space-y-2">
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
                <div className="space-y-2">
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

                <div className="space-y-2">
                  <Label>Title</Label>

                  <Input
                    placeholder="e.g. Meals Included"
                    {...register(`inclusions.${i}.title`)}
                  />

                  {err(errors.inclusions?.[i]?.title?.message)}
                </div>

                <div className="space-y-2 sm:col-span-2">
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
        <Button type="button" variant="outline" onClick={handleReset}>
          Reset Form
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="size-4 animate-spin" />
          )}

          {isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
