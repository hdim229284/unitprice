export type BaseUnit = "g" | "ml" | "each";

export interface Package {
  label: string;
  amount: number;
  baseAmount: number;
  baseUnit: BaseUnit;
  price: number;
}

interface UnitDef {
  base: BaseUnit;
  factor: number;
}

const UNITS: Record<string, UnitDef> = {
  mg: { base: "g", factor: 0.001 },
  g: { base: "g", factor: 1 },
  kg: { base: "g", factor: 1000 },
  oz: { base: "g", factor: 28.3495 },
  lb: { base: "g", factor: 453.592 },
  ml: { base: "ml", factor: 1 },
  cl: { base: "ml", factor: 10 },
  l: { base: "ml", factor: 1000 },
  pc: { base: "each", factor: 1 },
  pcs: { base: "each", factor: 1 },
  ct: { base: "each", factor: 1 },
  each: { base: "each", factor: 1 },
  pack: { base: "each", factor: 1 },
  x: { base: "each", factor: 1 }
};

const AMOUNT_RE = /^(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)?$/;

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}

export function parseAmount(raw: string): { amount: number; unit: string } {
  const match = AMOUNT_RE.exec(raw.trim());
  if (!match) throw new ParseError(`cannot read amount: ${raw}`);
  const amount = Number(match[1].replace(",", "."));
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ParseError(`amount must be positive: ${raw}`);
  }
  const unit = (match[2] ?? "each").toLowerCase();
  return { amount, unit };
}

export function parsePrice(raw: string): number {
  const cleaned = raw.trim().replace(/^\$/, "").replace(",", ".");
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) {
    throw new ParseError(`bad price: ${raw}`);
  }
  return value;
}

export function parseSpec(spec: string): Package {
  const cut = spec.lastIndexOf(":");
  if (cut <= 0 || cut === spec.length - 1) {
    throw new ParseError(`expected <size>:<price>, got ${spec}`);
  }
  const label = spec.slice(0, cut).trim();
  const price = parsePrice(spec.slice(cut + 1));
  const { amount, unit } = parseAmount(label);
  const def = UNITS[unit];
  if (!def) throw new ParseError(`unknown unit: ${unit}`);
  return {
    label,
    amount,
    baseAmount: amount * def.factor,
    baseUnit: def.base,
    price
  };
}
