// Run: node tests/calc.test.js
const assert = require('assert');
const C = require('../app/calc.js');

const settings = {
  rounding: 0,
  operators: [
    { id: 'iam', name: 'IAM', defaultPct: 7, buyPct: 9 },
    { id: 'inwi', name: 'Inwi', defaultPct: 6.5, buyPct: null },
    { id: 'orange', name: 'Orange', defaultPct: 6, buyPct: 8 }
  ]
};
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }

t('resolvePct: default, client, sale override', () => {
  assert.deepStrictEqual(C.resolvePct(settings, null, 'iam'), { pct: 7, source: 'default' });
  const cl = { pct: { iam: 8, inwi: '' } };
  assert.deepStrictEqual(C.resolvePct(settings, cl, 'iam'), { pct: 8, source: 'client' });
  assert.deepStrictEqual(C.resolvePct(settings, cl, 'inwi'), { pct: 6.5, source: 'default' });
  assert.deepStrictEqual(C.resolvePct(settings, cl, 'iam', '8,5'), { pct: 8.5, source: 'sale' });
  assert.deepStrictEqual(C.resolvePct(settings, cl, 'iam', 0), { pct: 0, source: 'sale' });
});

t('computeSale: totals per operator', () => {
  const r = C.computeSale(settings, [
    { op: 'iam', denom: 100, qty: 10 }, { op: 'iam', denom: 10, qty: 0 },
    { op: 'orange', denom: 50, qty: 2 }
  ], { iam: 7, orange: 6 });
  assert.strictEqual(r.face, 1100);
  assert.strictEqual(r.ops[0].amount, 930);
  assert.strictEqual(r.ops[1].amount, 94);
  assert.strictEqual(r.total, 1024);
  assert.strictEqual(r.discount, 76);
  assert.strictEqual(r.cards, 12);
});

t('computeSale: 6.5% of 5 DH and rounding step', () => {
  const r = C.computeSale(settings, [{ op: 'inwi', denom: 5, qty: 3 }], { inwi: 6.5 });
  assert.strictEqual(r.net, 14.03); // 15 × 0.935 = 14.025
  assert.strictEqual(C.computeSale({ rounding: 0.5, operators: [] }, [{ op: 'inwi', denom: 5, qty: 3 }], { inwi: 6.5 }).total, 14);
  assert.strictEqual(C.computeSale({ rounding: 1, operators: [] }, [{ op: 'inwi', denom: 5, qty: 3 }], { inwi: 6.5 }).total, 14);
});

t('splitPayment: full, partial, surplus to debt, change', () => {
  assert.deepStrictEqual(C.splitPayment(930, 930, 0, true), { paid: 930, credit: 0, debtPaid: 0, change: 0 });
  assert.deepStrictEqual(C.splitPayment(930, '500', 0, true), { paid: 500, credit: 430, debtPaid: 0, change: 0 });
  assert.deepStrictEqual(C.splitPayment(930, 1000, 50, true), { paid: 930, credit: 0, debtPaid: 50, change: 20 });
  assert.deepStrictEqual(C.splitPayment(930, 1000, 50, false), { paid: 930, credit: 0, debtPaid: 0, change: 70 });
  assert.deepStrictEqual(C.splitPayment(930, '', 0, true), { paid: 0, credit: 930, debtPaid: 0, change: 0 });
});

const data = {
  clients: [{ id: 'c1', name: 'A', openingDebt: 100 }, { id: 'c2', name: 'B' }],
  sales: [
    { id: 's1', day: '2026-12-03', clientId: 'c1', lines: [{ op: 'iam', denom: 100, qty: 10 }], pcts: { iam: 7 }, buyPcts: { iam: 9 }, total: 930, paid: 500, credit: 430 },
    { id: 's2', day: '2026-12-03', clientId: 'c2', lines: [{ op: 'inwi', denom: 20, qty: 5 }], pcts: { inwi: 6.5 }, buyPcts: { inwi: null }, total: 93.5, paid: 93.5, credit: 0 },
    { id: 's3', day: '2026-12-03', clientId: 'c1', status: 'cancelled', lines: [{ op: 'iam', denom: 100, qty: 50 }], pcts: { iam: 7 }, buyPcts: { iam: 9 }, total: 4650, paid: 0, credit: 4650 },
    { id: 's4', day: '2026-12-02', clientId: 'c1', lines: [{ op: 'orange', denom: 10, qty: 10 }], pcts: { orange: 6 }, buyPcts: { orange: 8 }, total: 94, paid: 0, credit: 94 }
  ],
  payments: [
    { id: 'p1', day: '2026-12-03', clientId: 'c1', amount: 94 },
    { id: 'p2', day: '2026-12-03', clientId: 'c1', amount: 1000, cancelled: true }
  ],
  moves: [
    { id: 'm1', op: 'iam', denom: 100, qty: 20, type: 'purchase' },
    { id: 'm2', op: 'inwi', denom: 20, qty: 10, type: 'purchase' },
    { id: 'm3', op: 'inwi', denom: 20, qty: -1, type: 'adjust' }
  ],
  expenses: [{ id: 'e1', day: '2026-12-03', amount: 30, label: 'essence' }],
  days: [{ day: '2026-12-03', openingCash: 200, countedCash: 750 }]
};

t('clientBalance: opening + credit − payments, cancelled ignored', () => {
  assert.strictEqual(C.clientBalance(data.clients[0], data.sales, data.payments), 100 + 430 + 94 - 94);
  assert.strictEqual(C.clientBalance(data.clients[1], data.sales, data.payments), 0);
});

t('stockLevels: purchases − sales, cancelled sale ignored', () => {
  const st = C.stockLevels(data.moves, data.sales);
  assert.strictEqual(st['iam|100'], 10);
  assert.strictEqual(st['inwi|20'], 4);
  assert.strictEqual(st['orange|10'], -10);
});

t('saleProfit: total − cost, null when buy % unknown', () => {
  assert.strictEqual(C.saleProfit(data.sales[0]), 20); // 930 − 910
  assert.strictEqual(C.saleProfit(data.sales[1]), null);
  // buy % not saved in the sale → current settings are used
  const s5 = { lines: [{ op: 'iam', denom: 10, qty: 10 }], pcts: { iam: 7 }, buyPcts: { iam: null }, total: 93 };
  assert.strictEqual(C.saleProfit(s5, settings), 2);
  assert.strictEqual(C.saleProfit(s5), null);
});

t('daySummary: cash expected, gap, credit, debt', () => {
  const s = C.daySummary('2026-12-03', data, settings);
  assert.strictEqual(s.salesCount, 2);
  assert.strictEqual(s.cashFromSales, 593.5);
  assert.strictEqual(s.debtsCollected, 94);
  assert.strictEqual(s.expensesTotal, 30);
  assert.strictEqual(s.expected, 200 + 593.5 + 94 - 30);
  assert.strictEqual(s.gap, 750 - 857.5);
  assert.strictEqual(s.newCredit, 430);
  assert.strictEqual(s.totalDebt, 530);
  assert.strictEqual(s.profit, null); // Inwi buy % missing
  assert.strictEqual(s.sales.perOp.iam.profit, 20);
  assert.strictEqual(s.sales.perOp.iam.denoms[100], 10);
  assert.strictEqual(s.sales.perOp.inwi.profit, null);
});

t('aggregateSales: rounding difference stays in operator amounts', () => {
  const sale = { lines: [{ op: 'inwi', denom: 5, qty: 3 }], pcts: { inwi: 6.5 }, buyPcts: { inwi: 8 }, total: 14, paid: 14, credit: 0 };
  const a = C.aggregateSales([sale], settings);
  assert.strictEqual(a.perOp.inwi.amount, 14);
  assert.strictEqual(a.profit, C.saleProfit(sale));
  assert.strictEqual(a.perOp.inwi.profit, a.profit);
});

t('denomGrid: qty per card and operator, cancelled ignored', () => {
  const g = C.denomGrid(data.sales.filter(s => s.day === '2026-12-03'), settings);
  assert.strictEqual(g.cell.iam[100].qty, 10);
  assert.strictEqual(g.cell.iam[100].amount, 930);
  assert.strictEqual(g.cell.inwi[20].qty, 5);
  assert.strictEqual(g.row[100].qty, 10);
  assert.strictEqual(g.col.inwi.face, 100);
  assert.strictEqual(g.total.qty, 15);
  assert.strictEqual(g.total.amount, 1023.5);
  assert.ok(g.denoms.indexOf(100) >= 0 && g.denoms.indexOf(20) >= 0);
});

t('dayKey local and normPhone', () => {
  assert.strictEqual(C.dayKey(new Date(2026, 0, 1, 0, 5)), '2026-01-01');
  assert.strictEqual(C.normPhone('+212 6 12-34-56-78'), '612345678');
});

console.log(n + ' tests passed');
