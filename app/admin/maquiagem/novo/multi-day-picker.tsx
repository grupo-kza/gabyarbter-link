"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_BLOCK_DAYS, addRange, shortDayLabel, toggleDate } from "@/lib/make/multi-day";

const WEEKDAYS_SHORT = ["D", "S", "T", "Q", "Q", "S", "S"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function monthLabel(year: number, month: number): string {
  const s = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month, 1, 12)),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildCells(year: number, month: number): (string | null)[] {
  const firstDow = new Date(Date.UTC(year, month, 1, 12)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${year}-${pad(month + 1)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const inputCls =
  "w-full rounded-[0.9rem] bg-paper hairline px-3 py-2.5 text-sm text-ink focus:border-sage-300 focus:ring-2 focus:ring-sage-100 outline-none transition";

/**
 * Calendário para marcar vários dias: toque marca e desmarca; "de ... até ..."
 * marca um período seguido. Dias antes de hoje ficam desligados.
 */
export function MultiDayPicker({
  value,
  onChange,
  today,
}: {
  value: string[];
  onChange: (dates: string[]) => void;
  today: string;
}) {
  const start = value[0] ?? today;
  const [year, setYear] = useState(Number(start.slice(0, 4)));
  const [month, setMonth] = useState(Number(start.slice(5, 7)) - 1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const cells = buildCells(year, month);
  const selected = new Set(value);

  function shiftMonth(delta: number) {
    const d = new Date(Date.UTC(year, month + delta, 1, 12));
    setYear(d.getUTCFullYear());
    setMonth(d.getUTCMonth());
  }

  function markRange() {
    if (!from || !to) return;
    const a = from < today ? today : from;
    if (to < a) return; // período todo no passado ou invertido
    onChange(addRange(value, a, to));
    setFrom("");
    setTo("");
  }

  const tooMany = value.length > MAX_BLOCK_DAYS;

  return (
    <div className="space-y-3">
      <div className="rounded-[1rem] bg-paper hairline p-3">
        <div className="flex items-center justify-between mb-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="size-10 inline-flex items-center justify-center rounded-full text-ink-soft hover:text-ink hover:bg-cream-soft"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-sm font-medium text-ink">{monthLabel(year, month)}</span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="size-10 inline-flex items-center justify-center rounded-full text-ink-soft hover:text-ink hover:bg-cream-soft"
            aria-label="Próximo mês"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-ink-soft mb-1">
          {WEEKDAYS_SHORT.map((d, i) => (
            <div key={i} className="py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((ymd, i) => {
            if (!ymd) return <div key={i} aria-hidden />;
            const isSel = selected.has(ymd);
            const isPast = ymd < today;
            return (
              <button
                key={ymd}
                type="button"
                disabled={isPast}
                onClick={() => onChange(toggleDate(value, ymd))}
                aria-pressed={isSel}
                aria-label={shortDayLabel(ymd)}
                className={cn(
                  "h-10 rounded-[0.7rem] text-sm tabular-nums transition",
                  isSel
                    ? "bg-ink text-cream font-medium"
                    : isPast
                      ? "text-ink-mute/50 cursor-not-allowed"
                      : "text-ink hover:bg-cream-soft",
                  !isSel && ymd === today && "ring-1 ring-sage-300",
                )}
              >
                {Number(ymd.slice(8, 10))}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-ink-soft mb-1.5">Ou marque um período seguido</span>
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
          <label className="block">
            <span className="block text-[11px] text-ink-soft mb-1">De</span>
            <input type="date" value={from} min={today} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-[11px] text-ink-soft mb-1">Até</span>
            <input type="date" value={to} min={from || today} onChange={(e) => setTo(e.target.value)} className={inputCls} />
          </label>
          <button
            type="button"
            onClick={markRange}
            disabled={!from || !to}
            className="h-[42px] px-3 rounded-full bg-cream-soft hairline text-sm font-medium text-ink disabled:opacity-40"
          >
            Marcar
          </button>
        </div>
      </div>

      {value.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className={cn("text-xs font-medium", tooMany ? "text-terra" : "text-ink")}>
              {value.length === 1 ? "1 dia marcado" : `${value.length} dias marcados`}
              {tooMany && ` (máximo ${MAX_BLOCK_DAYS})`}
            </span>
            <button type="button" onClick={() => onChange([])} className="text-xs text-ink-soft underline">
              Limpar
            </button>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {value.map((ymd) => (
              <li key={ymd}>
                <button
                  type="button"
                  onClick={() => onChange(toggleDate(value, ymd))}
                  className="inline-flex items-center gap-1 rounded-full bg-cream-soft hairline pl-2.5 pr-1.5 py-1 text-xs text-ink"
                  aria-label={`Tirar ${shortDayLabel(ymd)}`}
                >
                  {shortDayLabel(ymd)}
                  <X className="size-3.5 text-ink-soft" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
