"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];
const YEARS_AHEAD = 3;

interface MonthPickerProps {
    id: string;
    /** "YYYY-MM" or "" for no month (same value the old month input held). */
    value: string;
    onChange: (value: string) => void;
}

function parse(value: string): { year: number; month: number } | null {
    const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
    return m ? { year: Number(m[1]), month: Number(m[2]) - 1 } : null;
}

export default function MonthPicker({ id, value, onChange }: MonthPickerProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const selected = parse(value);

    const today = new Date();
    const curYear = today.getFullYear();
    const curMonth = today.getMonth();

    const [open, setOpen] = useState(false);
    const [year, setYear] = useState(selected?.year ?? curYear);

    // Close on outside click or Escape
    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const toggle = () => {
        if (!open) setYear(selected?.year ?? curYear); // open on the selected year
        setOpen((o) => !o);
    };

    const pick = (month: number) => {
        onChange(`${year}-${String(month + 1).padStart(2, "0")}`);
        setOpen(false);
        triggerRef.current?.focus();
    };

    const clear = () => {
        onChange("");
        setOpen(false);
    };

    const isPast = (month: number) => year < curYear || (year === curYear && month < curMonth);

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={triggerRef}
                id={id}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={toggle}
                className="block w-full rounded-md px-1 -mx-1 py-0.5 text-left text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#1f5a4a]/40"
            >
                {selected ? (
                    `${MONTHS_FULL[selected.month]} ${selected.year}`
                ) : (
                    <span className="text-neutral-400">Any month</span>
                )}
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-label="Choose a month"
                    className="absolute left-1/2 top-full z-50 mt-5 w-72 -translate-x-1/2 rounded-2xl border bg-white p-4 text-left shadow-xl"
                >
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            aria-label="Previous year"
                            disabled={year <= curYear}
                            onClick={() => setYear((y) => y - 1)}
                            className="rounded-full p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                            <ChevronLeftIcon className="size-5" aria-hidden="true" />
                        </button>
                        <span className="text-base font-bold text-[#10302a]" aria-live="polite">
                            {year}
                        </span>
                        <button
                            type="button"
                            aria-label="Next year"
                            disabled={year >= curYear + YEARS_AHEAD}
                            onClick={() => setYear((y) => y + 1)}
                            className="rounded-full p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                            <ChevronRightIcon className="size-5" aria-hidden="true" />
                        </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        {MONTHS.map((label, m) => {
                            const isSelected = selected?.year === year && selected.month === m;
                            const isCurrent = year === curYear && m === curMonth;
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    disabled={isPast(m) && !isSelected}
                                    aria-pressed={isSelected}
                                    aria-label={`${MONTHS_FULL[m]} ${year}`}
                                    onClick={() => pick(m)}
                                    className={[
                                        "relative h-11 rounded-xl text-sm font-semibold transition-colors",
                                        isSelected
                                            ? "bg-[#10302a] text-white"
                                            : "text-neutral-800 hover:bg-[#10302a]/10 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent",
                                    ].join(" ")}
                                >
                                    {label}
                                    {isCurrent && !isSelected && (
                                        <span className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[#f5b82e]" aria-hidden="true" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                        <span className="text-neutral-500">Trips departing in the month</span>
                        {value && (
                            <button type="button" onClick={clear} className="font-semibold text-[#1f5a4a] hover:underline">
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}