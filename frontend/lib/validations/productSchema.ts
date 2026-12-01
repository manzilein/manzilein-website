import { z } from "zod";

const itineraryDaySchema = z.object({
  dayNumber: z.number().min(1, "Day number is required"),
  description: z.string().min(1, "Description is required"),
  image: z.string().optional(),
  // imageUrl: z.string().optional(),
  file: z.custom<File>().optional(),
});

const gallerySlotSchema = z.object({
  image: z.string().optional(), // existing Cloudinary URL (edit mode)
  file: z.custom<File>().nullable().optional(), // newly picked file
});

const departureDateSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  totalSeats: z.number().min(1, "At least 1 seat is required"),
  availableSeats: z.number().min(0, "Available seats cannot be negative"),
});

const inclusionSchema = z.object({
  category: z.enum(["FOOD", "TRANSPORT", "TAX", "FEES", "OTHER"]),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
});

export const productSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  durationDays: z.number().min(1, "Duration must be at least 1 day"),
  packagePrice: z.number().min(0, "Price cannot be negative"),
  heroUrl: z.string().optional(),
  // Add this
  // heroFile: z.instanceof(File).nullable().optional(),
  heroFile: z.custom<File>().nullable().optional(),

  // 4 slider slots: photos 1-3 required, photo 4 optional
  gallery: z.array(gallerySlotSchema).length(4),

  days: z.array(itineraryDaySchema).default([]),

  departureDates: z.array(departureDateSchema).default([]),

  inclusions: z.array(inclusionSchema).default([]),
}).superRefine((data, ctx) => {
  data.gallery.forEach((slot, i) => {
    if (i < 3 && !slot.file && !slot.image) {
      ctx.addIssue({
        code: "custom",
        message: "This photo is required",
        path: ["gallery", i, "file"],
      });
    }
  });
});

// export type ProductFormValues = z.infer<typeof productSchema>;

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormValues = z.output<typeof productSchema>;