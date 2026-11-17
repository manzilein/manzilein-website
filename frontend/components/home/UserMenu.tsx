"use client";

import { useEffect, useRef, useState } from "react";
import { MailIcon, UserIcon } from "lucide-react";
import { useAppSelector } from "@/app/lib/redux/hooks";

// 1. Add the name fields to your interface based on what your API returns
interface User {
    name?: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    surname?: string; // Sometimes backends use "surname" instead of "lastName"
    email?: string;
}

export default function UserMenu() {
    const user = useAppSelector((s) => s.auth.user) as User | null;

    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    if (!user) return null;

    // 2. Extract first and last name
    const firstName = user.firstName || "";
    // Check for lastName or surname, whichever your backend uses
    const lastName = user.lastName || user.surname || "";

    // Fallback to fullName or name if firstName is empty
    const displayName = user.name || user.fullName || `${firstName} ${lastName}`.trim() || "User";

    // For the circle avatar, use the first letter of the first name
    const initial = (firstName || displayName).charAt(0).toUpperCase();
    const email = user.email;

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex size-9 items-center justify-center rounded-full border-2 border-secondary bg-rust-deep text-white transition-colors hover:bg-primary"
            >
                <UserIcon className="size-5" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border bg-white text-neutral-900 shadow-xl"
                >
                    <div className="flex items-center gap-3 border-b px-4 py-3">
                        {/* Avatar Circle */}
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rust-deep font-bold text-white">
                            {initial}
                        </div>

                        {/* Name and Email Area */}
                        <div className="min-w-0">
                            {/* 3. Render Name and Surname here */}
                            <p className="truncate text-sm font-semibold">
                                {firstName} {lastName}
                                {/* If they don't have firstName/lastName but have 'name', show that instead */}
                                {!firstName && !lastName && displayName}
                            </p>

                            {email && (
                                <p className="flex items-center gap-1 truncate text-xs text-neutral-500">
                                    <MailIcon className="size-3 shrink-0" />
                                    <span className="truncate">{email}</span>
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}