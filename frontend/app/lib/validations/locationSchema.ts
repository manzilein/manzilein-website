import { z } from "zod";

export const locationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name is too long"),
    // empty = auto-generate from the name on the server
    slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only")
        .or(z.literal(""))
        .optional(),
    description: z.string().trim().max(2000, "Description is too long").optional(),
    // State for a city, City for a tourist spot (checked in the form's onSubmit)
    parentId: z.string().optional(),
    imageFile: z
        .custom<File>((v) => typeof File !== "undefined" && v instanceof File)
        .optional(),
    imageUrl: z.string().optional(),
});

export type LocationFormValues = z.infer<typeof locationSchema>;