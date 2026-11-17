import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  textClassName?: string;
};

export default function Logo({ className, textClassName }: LogoProps) {
  return (
    <span className={cn("flex flex-col items-center gap-0.5 text-white", className)}>
      <svg width="44" height="30" viewBox="0 0 44 30" fill="none" aria-hidden="true">
        <path d="M2 28 16 6l8 12 5-7 13 17H2Z" fill="currentColor" />
        <circle cx="33" cy="6" r="3" fill="#ffc83d" />
      </svg>
      <span className={cn("text-[15px] font-semibold tracking-wider", textClassName)}>Manzilein</span>
    </span>
  );
}
