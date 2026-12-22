"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Button, PlaylistCard, SearchField } from "../../shared/ui/controls";

const lists = [
  { name: "Culto de domingo", songs: ["Primeira luz", "Casa aberta", "Outra estação"] },
  { name: "Ensaio acústico", songs: ["Casa aberta", "Margem do rio"] },
  { name: "Louvor de sexta", songs: ["Sobre as águas"] }
];
const clean = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function Gallery() {
  const [term, setTerm] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [size, setSize] = useState(20);
  const visible = lists.filter(list => clean(list.name).includes(clean(term)));
  return <>
    <section aria-labelledby="lists" className="mt-10">
      <h2 className="mb-4 text-2xl font-semibold" id="lists">Playlists de exemplo</h2>
      <div className="flex flex-col gap-4 sm:flex-row">
        <SearchField label="Buscar playlist" value={term} onChange={event => {
          setTerm(event.target.value);
          setSelected(null);
        }}/>
        <Button onClick={() => { setTerm(""); setSelected(null); setSize(20); }}>
          <RotateCcw aria-hidden size={18}/>Restaurar exemplo
        </Button>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {visible.map(list => {
          const index = lists.indexOf(list);
          return <PlaylistCard key={list.name} title={list.name} count={list.songs.length}
            index={index} onOpen={() => setSelected(index)}/>;
        })}
      </div>
      <div role="status" className="mt-4 text-muted">
        {selected !== null ? <><b className="text-ink">{lists[selected].name}</b>
          <ol className="mt-2 list-inside list-decimal">{lists[selected].songs.map(song => <li key={song}>{song}</li>)}</ol></>
          : visible.length ? "Escolha uma playlist para conferir a ordem das músicas." : "Nenhuma playlist encontrada."}
      </div>
    </section>
    <section className="mt-10" aria-labelledby="reader">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 id="reader" className="text-2xl font-semibold">Leitura da cifra</h2>
        <div className="flex items-center gap-3">
          <Button variant="outline" aria-label="Diminuir fonte" disabled={size <= 16} onClick={() => setSize(size-2)}><Minus aria-hidden size={18}/></Button>
          <output className="font-mono">{size} px</output>
          <Button variant="outline" aria-label="Aumentar fonte" disabled={size >= 40} onClick={() => setSize(size+2)}><Plus aria-hidden size={18}/></Button>
        </div>
      </div>
      <pre tabIndex={0} role="region" aria-label="Trecho de Primeira luz" className="overflow-x-auto rounded-2xl bg-panel p-5 font-mono leading-relaxed" style={{fontSize: size / 16 + "rem"}}>
        <span className="text-muted">[Intro] </span><strong className="text-accent">B  E/B  B  B/D#  E</strong>{"\n\n"}
        <strong className="text-accent">B        E          B</strong>{"\nA manhã desenha o horizonte"}
      </pre>
    </section>
  </>;
}
