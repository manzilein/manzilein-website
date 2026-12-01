import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  textClassName?: string;
};

export default function Logo({ className, textClassName }: LogoProps) {
  return (
    <span className={cn("flex items-center gap-2.5 text-white", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-[#f5b82e] text-[#10302a]">
        <svg width="22" height="16" viewBox="0 0 44 30" fill="none" aria-hidden="true">
          <path d="M2 28 16 6l8 12 5-7 13 17H2Z" fill="currentColor" />
        </svg>
      </span>
      <span className={cn("font-display text-xl font-bold tracking-tight", textClassName)}>
        Manzilein
      </span>
    </span>
  );
}