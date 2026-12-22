import { Navigation } from "../../shared/ui/controls";
import { Gallery } from "./gallery";

export const metadata = { title: "SetFlow · Design System" };

export default function DesignSystem() {
  return <>
    <Navigation>
      <a href="/" className="py-3 text-muted hover:underline">Início</a>
      <a href="/design-system" aria-current="page" className="border-b-2 border-accent py-3 font-semibold text-accent">Design System</a>
    </Navigation>
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-10 sm:py-16">
      <p className="font-mono text-sm uppercase tracking-widest text-accent">Sprint 02 · Componentes</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Design System</h1>
      <p className="mt-3 text-muted">Explore os componentes com dados de exemplo. Sua biblioteca permanece intacta.</p>
      <Gallery/>
    </main>
  </>;
}
