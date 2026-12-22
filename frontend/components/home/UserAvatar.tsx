"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

type AvatarUser = {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    avatar?: string | null;
};

// Shows the user's photo (e.g. from Google) or, if there's none or it fails to load, their initials
export default function UserAvatar({ user, className }: { user: AvatarUser; className?: string }) {
    // Remember which URL failed, so a new avatar gets a fresh try
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const src = user.avatar && user.avatar !== failedSrc ? user.avatar : null;

    const initials =
        ([user.firstName, user.lastName].filter(Boolean).map((n) => n![0]).join("") || user.email?.[0] || "?").toUpperCase();
    const label = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || "Account";

    return (
        <span
            className={cn(
                "grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#f5b82e] text-sm font-bold text-[#10302a]",
                className
            )}
        >
            {src ? (
                // Plain <img>: no next/image domain setup needed. no-referrer stops Google blocking the photo.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt={label}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedSrc(src)}
                    className="h-full w-full object-cover"
                />
            ) : (
                <span aria-label={label}>{initials}</span>
            )}
        </span>
    );
}