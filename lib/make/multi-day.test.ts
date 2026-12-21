import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_BLOCK_DAYS,
  addRange,
  datesInRange,
  normalizeDates,
  shortDayLabel,
  toggleDate,
  validateBlockDates,
} from "./multi-day.ts";

test("período atravessa a virada do ano com 8 dias", () => {
  const dias = datesInRange("2026-12-26", "2027-01-02");
  assert.equal(dias.length, 8);
  assert.equal(dias[0], "2026-12-26");
  assert.equal(dias[7], "2027-01-02");
});

test("período com pontas invertidas dá o mesmo resultado", () => {
  assert.deepEqual(datesInRange("2027-01-02", "2026-12-26"), datesInRange("2026-12-26", "2027-01-02"));
});

test("período inclui 29 de fevereiro em ano bissexto", () => {
  assert.deepEqual(datesInRange("2028-02-28", "2028-03-01"), ["2028-02-28", "2028-02-29", "2028-03-01"]);
});

test("data inválida não gera dias", () => {
  assert.deepEqual(datesInRange("2026-02-30", "2026-03-02"), []);
  assert.deepEqual(datesInRange("ontem", "2026-03-02"), []);
});

test("dias soltos: marcar, desmarcar e manter em ordem", () => {
  let dias: string[] = [];
  dias = toggleDate(dias, "2027-01-15");
  dias = toggleDate(dias, "2027-01-10");
  dias = toggleDate(dias, "2027-01-12");
  assert.deepEqual(dias, ["2027-01-10", "2027-01-12", "2027-01-15"]);
  dias = toggleDate(dias, "2027-01-12");
  assert.deepEqual(dias, ["2027-01-10", "2027-01-15"]);
});

test("período soma aos dias já marcados sem repetir", () => {
  const dias = addRange(["2027-01-10", "2027-01-20"], "2027-01-19", "2027-01-21");
  assert.deepEqual(dias, ["2027-01-10", "2027-01-19", "2027-01-20", "2027-01-21"]);
});

test("normaliza tirando repetido e inválido", () => {
  assert.deepEqual(normalizeDates(["2027-01-02", "x", "2027-01-01", "2027-01-02"]), ["2027-01-01", "2027-01-02"]);
});

test("limite de 60 dias por vez", () => {
  const sessenta = datesInRange("2027-01-01", "2027-03-01");
  assert.equal(sessenta.length, MAX_BLOCK_DAYS);
  assert.equal(validateBlockDates(sessenta), null);
  const sessentaEUm = datesInRange("2027-01-01", "2027-03-02");
  assert.match(validateBlockDates(sessentaEUm) ?? "", /até 60 dias/);
});

test("lista vazia ou com data inválida não salva", () => {
  assert.match(validateBlockDates([]) ?? "", /pelo menos um dia/);
  assert.match(validateBlockDates(["2027-13-01"]) ?? "", /inválido/);
});

test("rótulo curto do dia", () => {
  assert.equal(shortDayLabel("2026-12-26"), "sáb 26/12");
});
