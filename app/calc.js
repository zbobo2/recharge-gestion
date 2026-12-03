/* Recharge Gestion — pure business logic (no DOM, no storage). Runs in the browser and in node tests. */
(function (root) {
  'use strict';

  function r2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = typeof v === 'string' ? parseFloat(v.replace(',', '.').replace(/\s/g, '')) : Number(v);
    return isFinite(n) ? n : null;
  }

  function roundStep(x, step) {
    step = num(step) || 0;
    if (!step) return r2(x);
    return r2(Math.round(r2(x) / step) * step);
  }

  /** Percentage used for one operator: sale override > client % > operator default. */
  function resolvePct(settings, client, opId, override) {
    var o = num(override);
    if (o !== null) return { pct: o, source: 'sale' };
    var c = client && client.pct ? num(client.pct[opId]) : null;
    if (c !== null) return { pct: c, source: 'client' };
    var op = (settings.operators || []).filter(function (x) { return x.id === opId; })[0];
    return { pct: op ? (num(op.defaultPct) || 0) : 0, source: 'default' };
  }

  /**
   * items: [{op, denom, qty}], pcts: {op: pct}
   * returns {ops:[{op, cards, face, pct, amount, discount}], face, net, total, discount, cards}
   * Amount the client pays = face × (1 − pct/100); grand total rounded with settings.rounding.
   */
  function computeSale(settings, items, pcts) {
    var byOp = {}, order = [];
    (items || []).forEach(function (it) {
      var q = num(it.qty) || 0, d = num(it.denom) || 0;
      if (q <= 0 || d <= 0) return;
      if (!byOp[it.op]) { byOp[it.op] = { op: it.op, cards: 0, face: 0, pct: num(pcts && pcts[it.op]) || 0 }; order.push(it.op); }
      byOp[it.op].cards += q;
      byOp[it.op].face += q * d;
    });
    var face = 0, net = 0, cards = 0;
    var ops = order.map(function (k) {
      var o = byOp[k];
      o.face = r2(o.face);
      o.amount = r2(o.face * (1 - o.pct / 100));
      o.discount = r2(o.face - o.amount);
      face += o.face; net += o.amount; cards += o.cards;
      return o;
    });
    var total = roundStep(net, settings && settings.rounding);
    return { ops: ops, face: r2(face), net: r2(net), total: total, discount: r2(face - total), cards: cards };
  }

  /**
   * Split what the client hands over.
   * received >= total → sale fully paid; surplus goes to old debt (if asked) and the rest is change.
   * received < total → the rest becomes credit.
   */
  function splitPayment(total, received, oldDebt, applyExtraToDebt) {
    var rec = Math.max(0, num(received) || 0);
    total = r2(total);
    if (rec >= total) {
      var extra = r2(rec - total);
      var debtPaid = applyExtraToDebt ? Math.min(extra, Math.max(0, num(oldDebt) || 0)) : 0;
      return { paid: total, credit: 0, debtPaid: r2(debtPaid), change: r2(extra - debtPaid) };
    }
    return { paid: r2(rec), credit: r2(total - rec), debtPaid: 0, change: 0 };
  }

  function active(s) { return s && s.status !== 'cancelled' && !s.cancelled; }

  /** Debt of one client = opening debt + credit of his sales − his payments. */
  function clientBalance(client, sales, payments) {
    var id = client.id, b = num(client.openingDebt) || 0;
    (sales || []).forEach(function (s) { if (s.clientId === id && active(s)) b += num(s.credit) || 0; });
    (payments || []).forEach(function (p) { if (p.clientId === id && active(p)) b -= num(p.amount) || 0; });
    return r2(b);
  }

  function allBalances(data) {
    var out = {};
    (data.clients || []).forEach(function (c) { out[c.id] = clientBalance(c, data.sales, data.payments); });
    return out;
  }

  /** Stock per "op|denom" = purchases + corrections − cards of non-cancelled sales. */
  function stockLevels(moves, sales) {
    var st = {};
    function add(op, d, q) { var k = op + '|' + d; st[k] = r2((st[k] || 0) + q); }
    (moves || []).forEach(function (m) { if (active(m)) add(m.op, num(m.denom), num(m.qty) || 0); });
    (sales || []).forEach(function (s) {
      if (!active(s)) return;
      (s.lines || []).forEach(function (l) { add(l.op, num(l.denom), -(num(l.qty) || 0)); });
    });
    return st;
  }

  /** Buy % saved in the sale; if it was not set at that time, the current one from settings. */
  function buyPctOf(sale, opId, settings) {
    var b = num(sale.buyPcts && sale.buyPcts[opId]);
    if (b !== null) return b;
    var op = settings && (settings.operators || []).filter(function (x) { return x.id === opId; })[0];
    return op ? num(op.buyPct) : null;
  }

  /** His profit on one sale = what the client paid − what the cards cost him. null if a buy % is missing. */
  function saleProfit(sale, settings) {
    var cost = 0, ok = true;
    var faceByOp = {};
    (sale.lines || []).forEach(function (l) { faceByOp[l.op] = (faceByOp[l.op] || 0) + (num(l.qty) || 0) * (num(l.denom) || 0); });
    Object.keys(faceByOp).forEach(function (op) {
      var b = buyPctOf(sale, op, settings);
      if (b === null) { ok = false; return; }
      cost += faceByOp[op] * (1 - b / 100);
    });
    return ok ? r2((num(sale.total) || 0) - cost) : null;
  }

  /** Aggregate a list of sales by operator (cards per denomination, face, amount, profit). */
  function aggregateSales(sales, settings) {
    var perOp = {};
    (settings.operators || []).forEach(function (o) { perOp[o.id] = { op: o.id, cards: 0, face: 0, amount: 0, discount: 0, denoms: {}, profit: 0, profitKnown: true }; });
    var total = 0, face = 0, profit = 0, profitKnown = true, credit = 0, paid = 0;
    (sales || []).forEach(function (s) {
      if (!active(s)) return;
      total += num(s.total) || 0; credit += num(s.credit) || 0; paid += num(s.paid) || 0;
      var p = saleProfit(s, settings);
      if (p === null) profitKnown = false; else profit += p;
      var calc = computeSale({ rounding: 0 }, s.lines, s.pcts);
      // share the rounding difference of the sale across operators by face weight
      var rounding = (num(s.total) || 0) - calc.net;
      calc.ops.forEach(function (o) {
        var t = perOp[o.op] || (perOp[o.op] = { op: o.op, cards: 0, face: 0, amount: 0, discount: 0, denoms: {}, profit: 0, profitKnown: true });
        var share = calc.face ? rounding * o.face / calc.face : 0;
        t.cards += o.cards; t.face += o.face; t.amount += o.amount + share;
        face += o.face;
        var b = buyPctOf(s, o.op, settings);
        if (b === null) t.profitKnown = false; else t.profit += o.amount + share - o.face * (1 - b / 100);
      });
      (s.lines || []).forEach(function (l) {
        var t = perOp[l.op];
        if (!t || !(num(l.qty) > 0)) return;
        t.denoms[l.denom] = (t.denoms[l.denom] || 0) + (num(l.qty) || 0);
      });
    });
    Object.keys(perOp).forEach(function (k) {
      var t = perOp[k];
      t.face = r2(t.face); t.amount = r2(t.amount); t.discount = r2(t.face - t.amount);
      t.profit = t.profitKnown ? r2(t.profit) : null;
    });
    return { perOp: perOp, total: r2(total), face: r2(face), discount: r2(face - total), credit: r2(credit), paid: r2(paid),
      profit: profitKnown ? r2(profit) : null, count: (sales || []).filter(active).length };
  }


  /**
   * Cards sold per denomination × operator (for the day dashboard).
   * returns {denoms:[...], ops:[...], cell:{op:{denom:{qty, face, amount}}}, row:{denom:{qty, face, amount}}, col:{op:{qty, face, amount}}, total:{qty, face, amount}}
   * amount = face × (1 − % of the sale), before the rounding of the sale total.
   */
  function denomGrid(sales, settings) {
    var ops = (settings.operators || []).map(function (o) { return o.id; }), dset = {};
    (settings.operators || []).forEach(function (o) { if (o.active !== false) (o.denoms || []).forEach(function (d) { dset[d] = 1; }); });
    var cell = {}, row = {}, col = {}, total = { qty: 0, face: 0, amount: 0 };
    function bump(o, q, f, a) { o.qty += q; o.face = r2(o.face + f); o.amount = r2(o.amount + a); }
    (sales || []).forEach(function (s) {
      if (!active(s)) return;
      (s.lines || []).forEach(function (l) {
        var q = num(l.qty) || 0, d = num(l.denom) || 0; if (q <= 0 || d <= 0) return;
        var f = q * d, a = f * (1 - (num(s.pcts && s.pcts[l.op]) || 0) / 100);
        if (ops.indexOf(l.op) < 0) ops.push(l.op);
        dset[d] = 1;
        cell[l.op] = cell[l.op] || {};
        bump(cell[l.op][d] = cell[l.op][d] || { qty: 0, face: 0, amount: 0 }, q, f, a);
        bump(row[d] = row[d] || { qty: 0, face: 0, amount: 0 }, q, f, a);
        bump(col[l.op] = col[l.op] || { qty: 0, face: 0, amount: 0 }, q, f, a);
        bump(total, q, f, a);
      });
    });
    var denoms = Object.keys(dset).map(Number).sort(function (a, b) { return a - b; });
    return { denoms: denoms, ops: ops, cell: cell, row: row, col: col, total: total };
  }

  /** End of day. data = {sales, payments, expenses, days, clients}. */
  function daySummary(day, data, settings) {
    var sales = (data.sales || []).filter(function (s) { return s.day === day && active(s); });
    var payments = (data.payments || []).filter(function (p) { return p.day === day && active(p); });
    var expenses = (data.expenses || []).filter(function (e) { return e.day === day && active(e); });
    var rec = (data.days || []).filter(function (d) { return d.day === day; })[0] || {};
    var agg = aggregateSales(sales, settings);
    var debtsCollected = r2(payments.reduce(function (a, p) { return a + (num(p.amount) || 0); }, 0));
    var expensesTotal = r2(expenses.reduce(function (a, e) { return a + (num(e.amount) || 0); }, 0));
    var opening = num(rec.openingCash) || 0;
    var expected = r2(opening + agg.paid + debtsCollected - expensesTotal);
    var counted = num(rec.countedCash);
    var balances = allBalances(data);
    var totalDebt = r2(Object.keys(balances).reduce(function (a, k) { return a + Math.max(0, balances[k]); }, 0));
    return {
      day: day, sales: agg, salesCount: sales.length,
      cashFromSales: agg.paid, debtsCollected: debtsCollected, expensesTotal: expensesTotal,
      opening: opening, expected: expected, counted: counted,
      gap: counted === null ? null : r2(counted - expected),
      newCredit: agg.credit, totalDebt: totalDebt, profit: agg.profit,
      netProfit: agg.profit === null ? null : r2(agg.profit - expensesTotal)
    };
  }

  /** Local calendar day "YYYY-MM-DD" (never UTC, so the first hours of a day are not lost). */
  function dayKey(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }

  function normPhone(p) {
    var digits = String(p || '').replace(/\D/g, '');
    return digits.length >= 9 ? digits.slice(-9) : digits;
  }

  var api = { r2: r2, num: num, roundStep: roundStep, resolvePct: resolvePct, computeSale: computeSale,
    splitPayment: splitPayment, clientBalance: clientBalance, allBalances: allBalances, stockLevels: stockLevels,
    saleProfit: saleProfit, buyPctOf: buyPctOf, denomGrid: denomGrid, aggregateSales: aggregateSales, daySummary: daySummary, dayKey: dayKey, normPhone: normPhone };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(this);
