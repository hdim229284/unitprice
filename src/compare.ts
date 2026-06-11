import type { Package } from "./parse.ts";

export interface Ranked {
  pkg: Package;
  unitPrice: number;
}

export function unitPrice(pkg: Package): number {
  if (pkg.baseAmount <= 0) throw new Error("base amount must be positive");
  return pkg.price / pkg.baseAmount;
}

export function rank(packages: Package[]): Map<string, Ranked[]> {
  const groups = new Map<string, Ranked[]>();
  for (const pkg of packages) {
    const list = groups.get(pkg.baseUnit) ?? [];
    list.push({ pkg, unitPrice: unitPrice(pkg) });
    groups.set(pkg.baseUnit, list);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.unitPrice - b.unitPrice);
  }
  return groups;
}

export function cheapest(packages: Package[]): Ranked {
  if (packages.length === 0) throw new Error("no packages given");
  const base = packages[0].baseUnit;
  for (const pkg of packages) {
    if (pkg.baseUnit !== base) {
      throw new Error("cannot compare different unit families");
    }
  }
  const ranked = rank(packages).get(base) ?? [];
  return ranked[0];
}

export function formatUnitPrice(value: number, base: string): string {
  if (base === "each") return `${value.toFixed(3)} / item`;
  if (base === "g") return `${(value * 100).toFixed(2)} / 100g`;
  return `${(value * 1000).toFixed(2)} / L`;
}

export function formatRow(row: Ranked, best: Ranked | undefined): string {
  const tag = row === best ? "  <- cheapest" : "";
  const price = row.pkg.price.toFixed(2).padStart(7);
  return `${row.pkg.label.padEnd(12)} ${price}  ${formatUnitPrice(row.unitPrice, row.pkg.baseUnit)}${tag}`;
}
