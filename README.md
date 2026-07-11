# unitprice

Compare unit prices across package sizes so you stop guessing whether the big bag is actually cheaper.

```
node --experimental-strip-types src/cli.ts 500g:2.49 1kg:4.20 250g:1.35
```

```
# g
500g            2.49  0.50 / 100g
250g            1.35  0.54 / 100g
1kg             4.20  0.42 / 100g  <- cheapest
```

## how it works

A spec is `<size>:<price>`. The size carries a unit, the price is a plain number.

- mass: mg, g, kg, oz, lb, normalised to grams
- volume: ml, cl, l, normalised to millilitres
- counts: pc, pcs, ct, each, pack, x, normalised to items

Each package becomes `price / baseAmount`. Results are grouped per unit family, because grams and litres cannot be ranked against each other.

## options

| flag | meaning |
| --- | --- |
| `--json` | print the ranking as JSON instead of a table |
| `-h`, `--help` | usage text |

Exit codes: `0` ok, `1` bad input, `2` nothing to compare.

## examples

Two families in one run:

```
$ unitprice 500g:2.49 1l:1.10
# g
500g            2.49  0.50 / 100g  <- cheapest
# ml
1l              1.10  0.11 / L  <- cheapest
```

Machine readable:

```
$ unitprice --json 750ml:3.10 2l:7.50
{
  "ml": [
    { "label": "2l", "price": 7.5, "unitPrice": 0.00375 },
    { "label": "750ml", "price": 3.1, "unitPrice": 0.004133 }
  ]
}
```

Clone it if you want a local copy: `git clone https://github.com/hdim229284/unitprice`.

## project layout

```
src/parse.ts     spec -> package record
src/compare.ts   normalise, rank, format
src/cli.ts       argv handling and output
tests/           node:test suites
```

## dev

```
node --experimental-strip-types --test tests/*.test.ts
```

## limitations

- no currency conversion, prices are whatever you type
- rounding happens at print time only
- one unit family per comparison, by design
