"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

type Page = {
  id: number;
  title: string;
  body: string;
};

const placeholderPages: Page[] = [
  { id: 1, title: "Page 1", body: "Placeholder content for page 1." },
  { id: 2, title: "Page 2", body: "Placeholder content for page 2." },
  { id: 3, title: "Page 3", body: "Placeholder content for page 3." },
];

export function PageCarousel() {
  const [index, setIndex] = useState(0);
  const active = useMemo(() => placeholderPages[index], [index]);

  const next = () => setIndex((prev) => Math.min(prev + 1, placeholderPages.length - 1));
  const back = () => setIndex((prev) => Math.max(prev - 1, 0));

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-8 rounded-3xl bg-white/80 p-8 shadow-xl backdrop-blur">
      <div className="flex w-full items-center justify-between">
        <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
          Placeholder Flow
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="font-semibold text-slate-900">{index + 1}</span>
          <span>/</span>
          <span>{placeholderPages.length}</span>
        </div>
      </div>

      <div className="w-full rounded-2xl bg-gradient-to-br from-slate-50 via-white to-slate-100 p-8 shadow-inner">
        <div className="flex items-baseline justify-between">
          <div className="text-3xl font-semibold text-slate-900">{active.title}</div>
          <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
            Step {active.id}
          </div>
        </div>
        <p className="mt-6 text-lg text-slate-700">{active.body}</p>
        <div className="mt-10 grid grid-cols-3 gap-4 text-sm text-slate-500">
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-4">
            Form placeholder
          </div>
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-4">
            Sidebar placeholder
          </div>
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-4">
            Summary placeholder
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-3">
        <Button variant="ghost" onClick={back} disabled={index === 0}>
          Back
        </Button>
        <div className="flex-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${((index + 1) / placeholderPages.length) * 100}%` }}
            />
          </div>
        </div>
        <Button onClick={next} disabled={index === placeholderPages.length - 1}>
          Next
        </Button>
      </div>
    </div>
  );
}
