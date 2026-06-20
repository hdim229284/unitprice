import { parseSpec, ParseError } from "./parse.ts";
import { rank, formatRow } from "./compare.ts";

const USAGE = `unitprice <size>:<price> [<size>:<price> ...]

examples:
  unitprice 500g:2.49 1kg:4.20
  unitprice --json 750ml:3.10 2l:7.50

options:
  --json      print machine-readable results
  -h, --help  show this text
`;

export interface Options {
  json: boolean;
  help: boolean;
  specs: string[];
}

export function parseArgs(argv: string[]): Options {
  const opts: Options = { json: false, help: false, specs: [] };
  for (const arg of argv) {
    if (arg === "--json") opts.json = true;
    else if (arg === "-h" || arg === "--help") opts.help = true;
    else if (arg.startsWith("-")) throw new ParseError(`unknown flag: ${arg}`);
    else opts.specs.push(arg);
  }
  return opts;
}

export interface RunResult {
  code: number;
  output: string;
}

export function run(argv: string[]): RunResult {
  try {
    const args = parseArgs(argv);
    if (args.help) return { code: 0, output: USAGE };
    if (args.specs.length === 0) {
      return { code: 2, output: `nothing to compare\n\n${USAGE}` };
    }
    const packages = args.specs.map(parseSpec);
    const groups = rank(packages);

    if (args.json) {
      const payload: Record<string, unknown> = {};
      for (const [base, rows] of groups) {
        payload[base] = rows.map((row) => ({
          label: row.pkg.label,
          price: row.pkg.price,
          unitPrice: Number(row.unitPrice.toFixed(6))
        }));
      }
      return { code: 0, output: JSON.stringify(payload, null, 2) };
    }

    const lines: string[] = [];
    for (const [base, rows] of groups) {
      lines.push(`# ${base}`);
      for (const row of rows) lines.push(formatRow(row, rows[0]));
    }
    return { code: 0, output: lines.join("\n") };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { code: 1, output: `error: ${message}` };
  }
}

export function main(argv: string[]): number {
  const result = run(argv);
  const stream = result.code === 0 ? process.stdout : process.stderr;
  stream.write(result.output + "\n");
  return result.code;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = main(process.argv.slice(2));
}
