import { ArrowUpRight, AudioLines, Search } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type ButtonProps = ComponentProps<"button"> & { variant?: "solid" | "outline" };

export function Button({ variant = "solid", type = "button", className = "", ...props }: ButtonProps) {
  const palette = variant === "solid"
    ? "bg-accent text-[#0a0c10] hover:bg-cyan-200"
    : "border border-outline bg-panel text-ink hover:border-accent";
  return <button {...props} type={type}
    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${palette} ${className}`} />;
}

type SearchProps = Omit<ComponentProps<"input">, "type" | "className"> & { label: string };

export function SearchField({ label, ...props }: SearchProps) {
  return <label className="relative block min-w-0 grow">
    <span className="sr-only">{label}</span>
    <Search aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={21}/>
    <input {...props} type="search" placeholder={props.placeholder ?? label}
      className="min-h-14 w-full rounded-xl border border-outline bg-panel pr-4 pl-12 text-ink placeholder:text-muted"/>
  </label>;
}

export function Navigation({ children }: { children: ReactNode }) {
  return <header className="border-b border-slate-700">
    <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-7 gap-y-2 px-5 py-4 sm:px-10">
      <span className="mr-auto flex items-center gap-2 text-2xl font-bold tracking-tight">
        <AudioLines aria-hidden className="text-accent" size={32}/>SetFlow
      </span>
      {children}
    </nav>
  </header>;
}

const colors = ["#00f0ff", "#c4a8ff", "#ffab89"];
function Wave({ index }: { index: number }) {
  return <svg aria-hidden viewBox="0 0 340 146" className="w-full bg-[#101620]" fill="none" stroke={colors[index % 3]}>
    {Array.from({ length: 27 }, (_, i) => {
      const height = 16 + i * 4.5;
      const shift = index * 48 + i * 2;
      return <path key={i} d={`M-5 ${height} C ${50+shift} ${168-i*5}, ${88+shift} ${-34+i*5}, 176 ${76+i*1.4} S 281 ${index * 50 + i * 4}, 350 ${120-i*4}`}/>;
    })}
  </svg>;
}

interface CardProps {
  title: string;
  count: number;
  index: number;
  onOpen: () => void;
}

export function PlaylistCard({ title, count, index, onOpen }: CardProps) {
  return <button type="button" onClick={onOpen}
    className="group overflow-hidden rounded-2xl border border-outline bg-panel text-left hover:border-accent">
    <Wave index={index}/>
    <span className="flex items-center justify-between gap-3 p-5">
      <span className="min-w-0">
        <span className="block text-xl font-bold wrap-anywhere">{title}</span>
        <span className="mt-1 block text-muted">{count} {count === 1 ? "música" : "músicas"}</span>
      </span>
      <ArrowUpRight aria-hidden className="shrink-0 text-accent"/>
    </span>
  </button>;
}
