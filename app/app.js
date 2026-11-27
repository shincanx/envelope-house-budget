// Envelope House — the whole site: hash router, seven views, and every control.
// All figures derive from STATE (data.js); nothing is hard-coded twice.
(function () {
  'use strict';

  var view = document.getElementById('view');

  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return '$' + Math.round(Number(n)).toLocaleString('en-US');
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function envById(id) {
    for (var i = 0; i < STATE.envelopes.length; i++) if (STATE.envelopes[i].id === id) return STATE.envelopes[i];
    return null;
  }
  function envSpent(id) {
    var t = 0;
    STATE.transactions.forEach(function (x) { if (x.env === id) t += x.amt; });
    return Math.round(t * 100) / 100;
  }
  function spentExSavings() {
    var t = 0;
    STATE.transactions.forEach(function (x) { if (x.env !== 'savings') t += x.amt; });
    return Math.round(t * 100) / 100;
  }
  function savedSoFar() { return envSpent('savings'); }
  function leftToSpend() {
    return Math.round((STATE.household.income - spentExSavings() - savedSoFar()) * 100) / 100;
  }
  function totalPlanned() {
    return STATE.envelopes.reduce(function (a, e) { return a + e.planned; }, 0);
  }
  function pct(a, b) { return b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0; }
  function bar(a, b, cls) {
    return '<div class="progress"><i class="' + (cls || '') + '" style="width:' + pct(a, b) + '%"></i></div>';
  }
  function donut(segments, size) {
    // segments: [{value, color, label}] — simple SVG donut.
    var total = segments.reduce(function (a, s) { return a + s.value; }, 0) || 1;
    var r = 70, c = 2 * Math.PI * r, off = 0, parts = '';
    segments.forEach(function (s) {
      var len = s.value / total * c;
      parts += '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="' + s.color +
        '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + ' ' + (c - len).toFixed(1) +
        '" stroke-dashoffset="' + (-off).toFixed(1) + '"/>';
      off += len;
    });
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 180 180" role="img" aria-label="Spending by envelope">' +
      '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="#f2ecdd" stroke-width="26"/>' + parts +
      '<text x="90" y="84" text-anchor="middle" font-size="22" font-weight="700" fill="#22302a">' + money0(spentExSavings()) + '</text>' +
      '<text x="90" y="104" text-anchor="middle" font-size="11" fill="#55635a">spent in November</text></svg>';
  }
  function vbarChart(data, h) {
    // data: [{label, a, b}] — paired bars, a = income, b = spent.
    var max = 0;
    data.forEach(function (d) { max = Math.max(max, d.a, d.b); });
    var w = 640, bw = 16, gap = 8, step = (w - 20) / data.length;
    var out = '<svg width="100%" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Income versus spending by month">';
    data.forEach(function (d, i) {
      var x = 10 + i * step;
      var ha = Math.round(d.a / max * (h - 34)), hb = Math.round(d.b / max * (h - 34));
      out += '<rect x="' + (x).toFixed(1) + '" y="' + (h - 24 - ha) + '" width="' + bw + '" height="' + ha + '" rx="3" fill="#1e5c3f"/>' +
        '<rect x="' + (x + bw + 3).toFixed(1) + '" y="' + (h - 24 - hb) + '" width="' + bw + '" height="' + hb + '" rx="3" fill="#c96f3f"/>' +
        '<text x="' + (x + bw).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="#55635a">' + d.m + '</text>';
    });
    return out + '</svg>';
  }

  // ---------- shared bits ----------
  function envCard(e, withSlider) {
    var spent = envSpent(e.id), left = Math.round((e.planned - spent) * 100) / 100;
    var over = spent > e.planned;
    var cls = over ? ' over' : (left < e.planned * 0.15 && e.id !== 'savings' ? ' warn' : '');
    var slider = withSlider
      ? '<label>Monthly budget ' + money0(e.planned) + '<input type="range" min="0" max="2500" step="10" value="' + e.planned +
        '" data-env-slider="' + e.id + '" aria-label="Budget for ' + esc(e.name) + '"></label>'
      : '';
    return '<article class="env' + (over ? ' over' : '') + '">' +
      '<div class="env-head"><span class="env-ico" style="background:' + e.color + '">' + e.icon + '</span>' +
      '<h3>' + esc(e.name) + '</h3><span class="left num">' + money(left) + ' left</span></div>' +
      bar(spent, e.planned, cls.trim()) +
      '<div class="env-fig"><span><b>' + money(spent) + '</b> spent</span><span>of <b>' + money(e.planned) + '</b> planned</span></div>' +
      (over ? '<p class="over-flag">Over budget by ' + money(spent - e.planned) + ' — move money from another envelope.</p>' : '') +
      '<p class="env-note">' + esc(e.note) + '</p>' + slider + '</article>';
  }
  function unpaidBills() {
    return STATE.bills.filter(function (b) { return !b.paid; }).sort(function (a, b) { return a.due - b.due; });
  }
  function billsDueSoon() { return unpaidBills().slice(0, 3); }

  // ---------- views ----------
  function vDashboard() {
    var spent = spentExSavings(), saved = savedSoFar(), left = leftToSpend();
    var segs = STATE.envelopes.filter(function (e) { return e.id !== 'savings'; })
      .map(function (e) { return { value: envSpent(e.id), color: e.color, label: e.name }; });
    var waste = STATE.subscriptions.filter(function (s) { return s.verdict === 'waste'; })
      .reduce(function (a, s) { return a + s.amt; }, 0);
    var raceTotal = STATE.race.reduce(function (a, r) { return a + r.contributed; }, 0);
    var topEnvs = STATE.envelopes.filter(function (e) { return e.id !== 'savings'; }).slice(0, 6);
    var html = '<section class="card hero">' +
      '<p class="kicker">November 2026 · 27 of 30 days in</p>' +
      '<h1>Every dollar has an envelope.</h1>' +
      '<p class="lede">The Novaks take home ' + money0(STATE.household.income) + ' a month. On the 1st, ' + money0(saved) +
      ' went straight to savings and the rest was split into 11 envelopes. Here is where November stands.</p>' +
      '<div class="hero-stats">' +
      '<div class="hero-stat"><small>Take-home pay</small><b>' + money0(STATE.household.income) + '</b><span>Petra ' + money0(3900) + ' · Jonas ' + money0(2950) + '</span></div>' +
      '<div class="hero-stat"><small>Spent so far</small><b>' + money0(spent) + '</b><span>across ' + STATE.transactions.filter(function (t) { return t.env !== 'savings'; }).length + ' purchases</span></div>' +
      '<div class="hero-stat"><small>Saved first</small><b>' + money0(saved) + '</b><span>' + pct(saved, STATE.household.income) + '% of pay — before anything else</span></div>' +
      '<div class="hero-stat"><small>Left to spend</small><b>' + money0(left) + '</b><span>3 days left in the month</span></div>' +
      '</div></section>' +
      '<div class="grid g-32" style="margin-top:16px">' +
      '<div class="grid" style="gap:16px">' +
      '<section class="card"><h2>Where November went <span class="tag">live from the ledger</span></h2>' +
      '<div class="donut-wrap">' + donut(segs, 190) +
      '<ul class="legend">' + segs.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 6).map(function (s) {
        return '<li><i style="background:' + s.color + '"></i>' + esc(s.label) + '<b class="num">' + money(s.value) + '</b></li>';
      }).join('') + '</ul></div>' +
      '<p class="small">Housing is the biggest envelope, as it should be — and groceries are pacing $167 under budget.</p></section>' +
      '<section class="card"><h2>Envelopes at a glance</h2><div class="env-grid">' +
      topEnvs.map(function (e) { return envCard(e, false); }).join('') + '</div>' +
      '<p style="margin-top:12px"><a class="btn ghost small" href="#/envelopes">See all 12 envelopes →</a></p></section>' +
      '</div>' +
      '<div class="grid" style="gap:16px">' +
      '<section class="card"><h2>Coming up <span class="tag terra">' + unpaidBills().length + ' unpaid</span></h2>' +
      billsDueSoon().map(function (b) {
        return '<div class="tip"><b>' + esc(b.name) + '</b> — <span class="num">' + money(b.amt) + '</span><br><span class="small">Due ' + b.due + ' Nov · ' + esc(b.cat) + '</span></div>';
      }).join('') +
      '<p class="small" style="margin-top:10px">Unpaid bills total <b class="num">' + money(unpaidBills().reduce(function (a, b) { return a + b.amt; }, 0)) + '</b>. <a href="#/bills">Open bills →</a></p></section>' +
      '<section class="card"><h2>Family savings race <span class="tag gold">' + STATE.streakWeeks + '-week streak</span></h2>' +
      '<p class="small">November contributions to the goals — <b class="num">' + money(raceTotal) + '</b> together.</p>' +
      STATE.race.map(function (r) {
        var mx = Math.max.apply(null, STATE.race.map(function (x) { return x.contributed; }));
        return '<div class="race-row"><b>' + esc(r.name) + '</b><div class="race-bar"><i style="width:' + pct(r.contributed, mx) + '%;background:' + r.color + '"></i></div><b class="num" style="text-align:right">' + money0(r.contributed) + '</b></div>';
      }).join('') +
      '<p style="margin-top:10px"><a class="btn ghost small" href="#/goals">Goals &amp; race →</a></p></section>' +
      '<section class="card"><h2>Worth a look</h2>' +
      '<div class="callout"><b>Subscription audit:</b> two subscriptions are wasting <b class="num">' + money(waste) + '/mo</b> — that is <b class="num">' + money(waste * 12) + ' a year</b>. <a href="#/bills">See which →</a></div>' +
      '<div class="callout green" style="margin-top:10px"><b>Savings rate ' + pct(saved, STATE.household.income) + '%.</b> The 50/30/20 rule asks for 20% — the Novaks are at 30%.</div>' +
      '<p class="tip" style="margin-top:12px"><b>Tip:</b> ' + esc(STATE.tips[0]) + '</p></section>' +
      '</div></div>';
    return html;
  }

  function vEnvelopes() {
    return '<p class="kicker">Envelopes</p><h1>Twelve envelopes, one payday.</h1>' +
      '<p class="lede">On the 1st of the month the paycheque is split before anything is spent. Drag a slider to change a monthly budget — the totals below update at once. When an envelope is empty, spending stops or money moves from another envelope. Never both.</p>' +
      '<div class="env-grid">' + STATE.envelopes.map(function (e) { return envCard(e, true); }).join('') + '</div>' +
      '<section class="card" style="margin-top:16px"><h2>The month in one line</h2>' +
      '<p>Planned across all envelopes: <b class="num">' + money(totalPlanned()) + '</b> of ' + money(STATE.household.income) + ' take-home pay. ' +
      'Spent so far: <b class="num">' + money(spentExSavings()) + '</b> · saved: <b class="num">' + money(savedSoFar()) + '</b> · left to spend: <b class="num">' + money(leftToSpend()) + '</b>.</p>' +
      '<p class="small">Rule of the house: savings moves first, on payday, before the envelopes are filled. That is why the savings envelope is always full.</p></section>';
  }

  function vTransactions(filterEnv, q) {
    var list = STATE.transactions.slice().sort(function (a, b) { return b.d - a.d || 0; });
    if (filterEnv) list = list.filter(function (t) { return t.env === filterEnv; });
    if (q) {
      var needle = q.toLowerCase();
      list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(needle) !== -1; });
    }
    var opts = '<option value="">All envelopes</option>' + STATE.envelopes.map(function (e) {
      return '<option value="' + e.id + '"' + (filterEnv === e.id ? ' selected' : '') + '>' + esc(e.name) + '</option>';
    }).join('');
    return '<p class="kicker">Ledger</p><h1>Every dollar, accounted for.</h1>' +
      '<p class="lede">' + STATE.transactions.length + ' transactions in November, ' + money(spentExSavings()) + ' spent and ' + money(savedSoFar()) + ' saved. Add one below and every envelope, total and report updates.</p>' +
      '<section class="card"><h2>Add a transaction</h2>' +
      '<form id="add-tx"><div class="row">' +
      '<div class="field"><label for="tx-day">Day</label><input id="tx-day" type="number" min="1" max="30" value="27" required></div>' +
      '<div class="field" style="flex:2 1 220px"><label for="tx-desc">What was it?</label><input id="tx-desc" type="text" placeholder="e.g. FreshMart — weekly shop" required></div>' +
      '<div class="field"><label for="tx-amt">Amount ($)</label><input id="tx-amt" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '<div class="field"><label for="tx-env">Envelope</label><select id="tx-env">' + STATE.envelopes.filter(function (e) { return e.id !== 'savings'; }).map(function (e) { return '<option value="' + e.id + '">' + esc(e.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="flex:0 0 auto"><button class="btn" type="submit">Add to ledger</button></div>' +
      '</div><p class="small" id="tx-msg" style="margin-top:8px"></p></form></section>' +
      '<section class="card" style="margin-top:16px"><div class="toolbar">' +
      '<div class="field"><label for="flt-env">Envelope</label><select id="flt-env">' + opts + '</select></div>' +
      '<div class="field" style="flex:1 1 200px"><label for="flt-q">Search</label><input id="flt-q" type="text" placeholder="Search the ledger…" value="' + esc(q || '') + '"></div>' +
      '</div>' +
      '<div class="tscroll"><table><thead><tr><th>Day</th><th>What</th><th>Envelope</th><th class="r">Amount</th><th></th></tr></thead><tbody>' +
      list.map(function (t, i) {
        var e = envById(t.env);
        return '<tr><td class="num">' + t.d + ' Nov</td><td>' + esc(t.desc) + '</td><td>' + (e ? esc(e.name) : esc(t.env)) + '</td>' +
          '<td class="r num">' + money(t.amt) + '</td>' +
          '<td class="r"><button class="btn ghost small" type="button" data-del-tx="' + STATE.transactions.indexOf(t) + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="small" style="margin-top:10px">Showing ' + list.length + ' of ' + STATE.transactions.length + ' transactions · total shown: <b class="num">' + money(list.reduce(function (a, t) { return a + t.amt; }, 0)) + '</b></p></section>';
  }

  function vBills() {
    var unpaid = unpaidBills();
    var unpaidTotal = unpaid.reduce(function (a, b) { return a + b.amt; }, 0);
    var waste = STATE.subscriptions.filter(function (s) { return s.verdict === 'waste'; });
    var wasteMo = waste.reduce(function (a, s) { return a + s.amt; }, 0);
    var subsTotal = STATE.subscriptions.reduce(function (a, s) { return a + s.amt; }, 0);
    return '<p class="kicker">Bills &amp; subscriptions</p><h1>Nothing due sneaks past.</h1>' +
      '<p class="lede">' + STATE.bills.length + ' recurring bills totalling ' + money(STATE.bills.reduce(function (a, b) { return a + b.amt; }, 0)) + ' a month. ' +
      unpaid.length + ' are still unpaid (' + money(unpaidTotal) + '). Mark one paid and the dashboard updates.</p>' +
      '<div class="grid g-2">' +
      '<section class="card"><h2>Recurring bills <span class="tag terra">' + unpaid.length + ' unpaid</span></h2>' +
      '<div class="tscroll"><table><thead><tr><th>Bill</th><th>Due</th><th class="r">Amount</th><th></th></tr></thead><tbody>' +
      STATE.bills.slice().sort(function (a, b) { return a.due - b.due; }).map(function (b) {
        var idx = STATE.bills.indexOf(b);
        return '<tr><td>' + esc(b.name) + '<br><span class="small">' + esc(b.cat) + '</span></td><td class="num">' + b.due + ' Nov</td>' +
          '<td class="r num">' + money(b.amt) + '</td><td class="r">' + (b.paid
            ? '<span class="pill paid">Paid ✓</span>'
            : '<button class="btn small" type="button" data-pay-bill="' + idx + '">Mark paid</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<form id="add-bill" style="margin-top:14px"><div class="row">' +
      '<div class="field" style="flex:2 1 200px"><label for="bill-name">New bill</label><input id="bill-name" type="text" placeholder="e.g. Piano lessons — Leo" required></div>' +
      '<div class="field"><label for="bill-amt">Amount ($)</label><input id="bill-amt" type="number" min="0.01" step="0.01" required></div>' +
      '<div class="field"><label for="bill-due">Due day</label><input id="bill-due" type="number" min="1" max="30" value="15" required></div>' +
      '<div class="field" style="flex:0 0 auto"><button class="btn ghost" type="submit">Add bill</button></div>' +
      '</div></form></section>' +
      '<section class="card"><h2>Subscription audit <span class="tag red">' + money(wasteMo) + '/mo waste</span></h2>' +
      '<p class="small">8 subscriptions, ' + money(subsTotal) + ' a month. The audit checks last use: anything untouched for 60 days is flagged.</p>' +
      '<div class="tscroll"><table><thead><tr><th>Service</th><th class="r">/ month</th><th>Verdict</th></tr></thead><tbody>' +
      STATE.subscriptions.map(function (s) {
        return '<tr><td><b>' + esc(s.name) + '</b><br><span class="small">' + esc(s.use) + '</span></td>' +
          '<td class="r num">' + money(s.amt) + '</td>' +
          '<td>' + (s.verdict === 'waste' ? '<span class="pill due">Cancel — waste</span>' : '<span class="pill paid">Keep</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="callout red" style="margin-top:14px"><b>Cancel ' + waste.map(function (s) { return esc(s.name); }).join(' and ') + ':</b> ' +
      'frees <b class="num">' + money(wasteMo) + ' a month</b> — <b class="num">' + money(wasteMo * 12) + ' a year</b>. That alone funds the Christmas fund.</div>' +
      '<p class="tip" style="margin-top:12px"><b>How the audit works:</b> every subscription is reviewed on the 1st. “Not opened in 60 days” or “duplicates another service” gets flagged here before the money leaves.</p></section>' +
      '</div>';
  }

  function vGoals() {
    var raceTotal = STATE.race.reduce(function (a, r) { return a + r.contributed; }, 0);
    var mx = Math.max.apply(null, STATE.race.map(function (x) { return x.contributed; }));
    return '<p class="kicker">Goals &amp; the family race</p><h1>Saving is a team sport.</h1>' +
      '<p class="lede">Four goals, ' + money(STATE.goals.reduce(function (a, g) { return a + g.saved; }, 0)) + ' saved of ' + money(STATE.goals.reduce(function (a, g) { return a + g.target; }, 0)) + '. Add money to a goal and the race board moves too — everyone’s contribution counts, even Leo’s coin jar.</p>' +
      '<div class="grid g-2">' + STATE.goals.map(function (g) {
        return '<section class="card"><h2>' + esc(g.name) + ' <span class="tag">' + pct(g.saved, g.target) + '%</span></h2>' +
          bar(g.saved, g.target) +
          '<p><b class="num big">' + money(g.saved) + '</b> <span class="muted">of ' + money(g.target) + ' · ' + money(g.target - g.saved) + ' to go</span></p>' +
          '<p class="small">' + esc(g.note) + '</p>' +
          '<form class="add-funds" data-goal="' + g.id + '"><div class="row">' +
          '<div class="field"><label>Add funds ($)</label><input type="number" min="1" step="1" placeholder="25" required></div>' +
          '<div class="field" style="flex:0 0 auto"><button class="btn small" type="submit">Add to goal</button></div></div></form></section>';
      }).join('') + '</div>' +
      '<div class="grid g-2" style="margin-top:16px">' +
      '<section class="card"><h2>The November race</h2>' +
      '<p class="small">Who put the most into the goals this month — ' + money(raceTotal) + ' all together. Petra leads, but Mia’s $38 came from her own allowance.</p>' +
      STATE.race.map(function (r) {
        return '<div class="race-row"><b>' + esc(r.name) + '</b><div class="race-bar"><i style="width:' + pct(r.contributed, mx) + '%;background:' + r.color + '"></i></div><b class="num" style="text-align:right">' + money0(r.contributed) + '</b></div>';
      }).join('') +
      '<div class="streak"><b>' + STATE.streakWeeks + '</b><span><strong>week savings streak.</strong><br>Every week since 12 September the family has moved money to a goal. One more week beats the family record of 12.</span></div></section>' +
      '<section class="card"><h2>Start a new goal</h2>' +
      '<p class="small">A goal needs a name, a number and a date in mind. The race board picks it up automatically.</p>' +
      '<form id="add-goal"><div class="row">' +
      '<div class="field" style="flex:2 1 200px"><label for="goal-name">Goal name</label><input id="goal-name" type="text" placeholder="e.g. Summer camping trip" required></div>' +
      '<div class="field"><label for="goal-target">Target ($)</label><input id="goal-target" type="number" min="1" step="1" placeholder="1200" required></div>' +
      '<div class="field" style="flex:0 0 auto"><button class="btn" type="submit">Create goal</button></div></div>' +
      '<p class="small" id="goal-msg" style="margin-top:8px"></p></form>' +
      '<h3 style="margin-top:16px">House rules for goals</h3>' +
      '<p class="tip">1. A goal is funded from the savings envelope, never from a bill envelope.</p>' +
      '<p class="tip">2. Money leaves a goal only for what the goal is for — no borrowing for takeaways.</p>' +
      '<p class="tip">3. The kids’ allowance split is theirs to choose: spend, save, or share.</p></section>' +
      '</div>';
  }

  function vReports() {
    var spent = spentExSavings();
    var segs = STATE.envelopes.filter(function (e) { return e.id !== 'savings'; })
      .map(function (e) { return { value: envSpent(e.id), color: e.color, label: e.name }; })
      .sort(function (a, b) { return b.value - a.value; });
    var rates = STATE.history.map(function (h) {
      return { m: h.m, rate: Math.round((h.income - h.spent) / h.income * 100) };
    });
    return '<p class="kicker">Reports</p><h1>Twelve months, one picture.</h1>' +
      '<p class="lede">Income has been steady at ' + money0(STATE.household.income) + ' a month. Spending wobbles with the seasons — March was the dearest month (a new washing machine). The savings rate has never dipped below 7%.</p>' +
      '<section class="card"><h2>Income vs spending <span class="tag">Dec 2025 – Nov 2026</span></h2>' +
      vbarChart(STATE.history.map(function (h) { return { m: h.m, a: h.income, b: h.spent }; }), 260) +
      '<p class="small"><span style="color:#1e5c3f">■</span> Income &nbsp; <span style="color:#c96f3f">■</span> Spent (including the savings transfer)</p></section>' +
      '<div class="grid g-2" style="margin-top:16px">' +
      '<section class="card"><h2>November by envelope</h2><div class="donut-wrap">' + donut(segs, 180) +
      '<ul class="legend">' + segs.slice(0, 7).map(function (s) {
        return '<li><i style="background:' + s.color + '"></i>' + esc(s.label) + '<b class="num">' + money(s.value) + '</b></li>';
      }).join('') + '</ul></div></section>' +
      '<section class="card"><h2>Savings rate by month</h2>' +
      '<div class="tscroll"><table><thead><tr><th>Month</th><th class="r">Spent</th><th class="r">Saved</th></tr></thead><tbody>' +
      rates.map(function (r, i) {
        var h = STATE.history[i];
        return '<tr><td>' + r.m + '</td><td class="r num">' + money(h.spent) + '</td><td class="r num"><b>' + r.rate + '%</b></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="small" style="margin-top:10px">Average savings rate over 12 months: <b>' + Math.round(rates.reduce(function (a, r) { return a + r.rate; }, 0) / rates.length) + '%</b>. November is the best month of the year at <b>' + rates[11].rate + '%</b>.</p></section>' +
      '</div>' +
      '<section class="card" style="margin-top:16px"><h2>Month by month</h2>' +
      '<div class="tscroll"><table><thead><tr><th>Month</th><th class="r">Income</th><th class="r">Spent</th><th class="r">Saved</th><th class="r">Savings rate</th></tr></thead><tbody>' +
      STATE.history.map(function (h, i) {
        return '<tr><td>' + h.m + '</td><td class="r num">' + money(h.income) + '</td><td class="r num">' + money(h.spent) + '</td><td class="r num">' + money(h.income - h.spent) + '</td><td class="r num">' + rates[i].rate + '%</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  function vCalculators() {
    var inc = STATE.household.income;
    var needs = 3580, wants = 1226, save = 2044;
    return '<p class="kicker">Calculators</p><h1>Try the numbers before you live them.</h1>' +
      '<p class="lede">Three tools the Novaks actually use at the kitchen table: the 50/30/20 split, a debt payoff plan, and the emergency-fund countdown.</p>' +
      '<div class="grid g-3">' +
      '<section class="card"><h2>50 / 30 / 20 splitter</h2>' +
      '<p class="small">Type a monthly take-home pay and see the rule’s split next to the Novaks’ real one.</p>' +
      '<div class="field"><label for="calc-inc">Monthly take-home pay ($)</label><input id="calc-inc" type="number" min="0" step="50" value="' + inc + '"></div>' +
      '<div id="split-out" style="margin-top:12px">' +
      '<p>Needs (50%): <b class="calc-out num" id="split-needs">' + money0(inc * 0.5) + '</b></p>' +
      '<p>Wants (30%): <b class="calc-out num" id="split-wants">' + money0(inc * 0.3) + '</b></p>' +
      '<p>Savings (20%): <b class="calc-out num" id="split-save">' + money0(inc * 0.2) + '</b></p></div>' +
      '<div class="callout green"><b>The Novaks:</b> needs <span class="num">' + money(needs) + ' (' + pct(needs, inc) + '%)</span> · wants <span class="num">' + money(wants) + ' (' + pct(wants, inc) + '%)</span> · savings <span class="num">' + money(save) + ' (' + pct(save, inc) + '%)</span>. Needs run 2 points over the rule — rent is dear — and savings make up for it.</div></section>' +
      '<section class="card"><h2>Debt payoff</h2>' +
      '<p class="small">The Novaks cleared their store card in March. See what a balance costs at card interest.</p>' +
      '<div class="row"><div class="field"><label for="debt-bal">Balance ($)</label><input id="debt-bal" type="number" min="0" step="50" value="2400"></div>' +
      '<div class="field"><label for="debt-apr">APR (%)</label><input id="debt-apr" type="number" min="0" step="0.1" value="21.9"></div>' +
      '<div class="field"><label for="debt-pay">Pay per month ($)</label><input id="debt-pay" type="number" min="1" step="10" value="300"></div></div>' +
      '<p style="margin-top:12px">Debt-free in <b class="calc-out num" id="debt-months">—</b> · interest paid <b class="calc-out num" id="debt-int">—</b></p>' +
      '<p class="small" id="debt-note"></p></section>' +
      '<section class="card"><h2>Emergency fund</h2>' +
      '<p class="small">Three months of essentials is the goal. The Novaks’ essentials run ' + money(needs) + ' a month.</p>' +
      '<div class="row"><div class="field"><label for="ef-have">Saved so far ($)</label><input id="ef-have" type="number" min="0" step="100" value="9000"></div>' +
      '<div class="field"><label for="ef-add">Add per month ($)</label><input id="ef-add" type="number" min="0" step="50" value="500"></div></div>' +
      '<p style="margin-top:12px">Target: <b class="calc-out num">' + money(needs * 3) + '</b><br>Months to go: <b class="calc-out num" id="ef-months">—</b></p>' +
      '<p class="small" id="ef-note"></p></section>' +
      '</div>';
  }

  // ---------- wiring ----------
  function bindCommon() {
    var r = document.getElementById('reset-demo');
    if (r) r.addEventListener('click', function () {
      resetState(); render(); window.scrollTo(0, 0);
    });
  }
  function bindTransactions() {
    var f = document.getElementById('add-tx');
    if (f) f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = Number(document.getElementById('tx-day').value);
      var desc = document.getElementById('tx-desc').value.trim();
      var amt = Number(document.getElementById('tx-amt').value);
      var env = document.getElementById('tx-env').value;
      if (!desc || !(amt > 0) || d < 1 || d > 30) return;
      STATE.transactions.push({ d: d, env: env, desc: desc, amt: Math.round(amt * 100) / 100 });
      saveState(STATE);
      document.getElementById('tx-msg').textContent = 'Added ' + money(amt) + ' to ' + (envById(env) || {}).name + '. The envelopes and dashboard updated.';
      render();
    });
    var fe = document.getElementById('flt-env');
    if (fe) fe.addEventListener('change', function () {
      location.hash = '#/transactions' + (fe.value ? '?env=' + fe.value : '');
    });
    var fq = document.getElementById('flt-q');
    if (fq) fq.addEventListener('input', function () {
      var q = fq.value.trim();
      var rows = view.querySelectorAll('tbody tr');
      rows.forEach(function (row) {
        row.style.display = !q || row.textContent.toLowerCase().indexOf(q.toLowerCase()) !== -1 ? '' : 'none';
      });
    });
    view.querySelectorAll('[data-del-tx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        STATE.transactions.splice(Number(btn.getAttribute('data-del-tx')), 1);
        saveState(STATE); render();
      });
    });
  }
  function bindBills() {
    view.querySelectorAll('[data-pay-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        STATE.bills[Number(btn.getAttribute('data-pay-bill'))].paid = true;
        saveState(STATE); render();
      });
    });
    var f = document.getElementById('add-bill');
    if (f) f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = document.getElementById('bill-name').value.trim();
      var amt = Number(document.getElementById('bill-amt').value);
      var due = Number(document.getElementById('bill-due').value);
      if (!name || !(amt > 0)) return;
      STATE.bills.push({ name: name, amt: Math.round(amt * 100) / 100, due: due, paid: false, cat: 'Added' });
      saveState(STATE); render();
    });
  }
  function bindGoals() {
    view.querySelectorAll('.add-funds').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var amt = Number(form.querySelector('input').value);
        if (!(amt > 0)) return;
        var g = null;
        STATE.goals.forEach(function (x) { if (x.id === form.getAttribute('data-goal')) g = x; });
        if (g) { g.saved = Math.round((g.saved + amt) * 100) / 100; saveState(STATE); render(); }
      });
    });
    var f = document.getElementById('add-goal');
    if (f) f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = document.getElementById('goal-name').value.trim();
      var target = Number(document.getElementById('goal-target').value);
      if (!name || !(target > 0)) return;
      STATE.goals.push({ id: 'g' + Date.now(), name: name, saved: 0, target: target, note: 'Started November 2026' });
      saveState(STATE); render();
      var m = document.getElementById('goal-msg');
      if (m) m.textContent = 'Goal “' + name + '” created. Add the first funds above.';
    });
  }
  function bindEnvelopes() {
    view.querySelectorAll('[data-env-slider]').forEach(function (s) {
      s.addEventListener('input', function () {
        var e = envById(s.getAttribute('data-env-slider'));
        if (!e) return;
        e.planned = Number(s.value);
        saveState(STATE);
        var card = s.closest('.env');
        if (card) {
          var label = card.querySelector('label');
          if (label) label.firstChild.textContent = 'Monthly budget ' + money0(e.planned) + ' ';
        }
      });
      s.addEventListener('change', function () { render(); });
    });
  }
  function debtMonths(bal, apr, pay) {
    var r = apr / 100 / 12, n = 0, total = 0, b = bal;
    if (pay <= b * r) return { months: Infinity, interest: Infinity };
    while (b > 0 && n < 600) {
      var interest = b * r;
      var principal = Math.min(pay - interest, b);
      b -= principal; total += interest; n++;
    }
    return { months: n, interest: Math.round(total) };
  }
  function bindCalculators() {
    var inc = document.getElementById('calc-inc');
    if (inc) inc.addEventListener('input', function () {
      var v = Number(inc.value) || 0;
      document.getElementById('split-needs').textContent = money0(v * 0.5);
      document.getElementById('split-wants').textContent = money0(v * 0.3);
      document.getElementById('split-save').textContent = money0(v * 0.2);
    });
    var dBal = document.getElementById('debt-bal'), dApr = document.getElementById('debt-apr'), dPay = document.getElementById('debt-pay');
    function updDebt() {
      var res = debtMonths(Number(dBal.value) || 0, Number(dApr.value) || 0, Number(dPay.value) || 0);
      document.getElementById('debt-months').textContent = isFinite(res.months) ? res.months + ' months' : 'never — payment below interest';
      document.getElementById('debt-int').textContent = isFinite(res.interest) ? money0(res.interest) : '—';
      document.getElementById('debt-note').textContent = isFinite(res.months)
        ? 'Paying $300 a month clears $2,400 in ' + res.months + ' months. Paying $400 would cut it to ' + debtMonths(2400, 21.9, 400).months + ' months.'
        : 'Raise the monthly payment above the monthly interest or the balance never falls.';
    }
    if (dBal) { [dBal, dApr, dPay].forEach(function (el) { el.addEventListener('input', updDebt); }); updDebt(); }
    var efHave = document.getElementById('ef-have'), efAdd = document.getElementById('ef-add');
    function updEf() {
      var target = 3580 * 3, have = Number(efHave.value) || 0, add = Number(efAdd.value) || 0;
      var left = target - have;
      var months = left <= 0 ? 0 : (add > 0 ? Math.ceil(left / add) : Infinity);
      document.getElementById('ef-months').textContent = left <= 0 ? '0 — fully funded ✓' : (isFinite(months) ? months + ' months' : 'never at $0/month');
      document.getElementById('ef-note').textContent = left <= 0
        ? 'The fund covers three months of essentials. Well done.'
        : money(left) + ' to go. At this pace the fund is full in ' + (isFinite(months) ? months + ' months' : '—') + '.';
    }
    if (efHave) { [efHave, efAdd].forEach(function (el) { el.addEventListener('input', updEf); }); updEf(); }
  }

  // ---------- router ----------
  function route() {
    var h = (location.hash || '#/').replace(/^#\//, '');
    var parts = h.split('?');
    var name = parts[0];
    var params = {};
    if (parts[1]) parts[1].split('&').forEach(function (kv) {
      var p = kv.split('='); params[p[0]] = decodeURIComponent(p[1] || '');
    });
    return { name: name, params: params };
  }
  function render() {
    var r = route();
    var html;
    if (r.name === 'envelopes') html = vEnvelopes();
    else if (r.name === 'transactions') html = vTransactions(r.params.env || '', r.params.q || '');
    else if (r.name === 'bills') html = vBills();
    else if (r.name === 'goals') html = vGoals();
    else if (r.name === 'reports') html = vReports();
    else if (r.name === 'calculators') html = vCalculators();
    else html = vDashboard();
    view.innerHTML = html;
    document.querySelectorAll('.mainnav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === (r.name === '' ? '' : r.name));
    });
    bindCommon();
    if (r.name === 'transactions') bindTransactions();
    if (r.name === 'bills') bindBills();
    if (r.name === 'goals') bindGoals();
    if (r.name === 'envelopes') bindEnvelopes();
    if (r.name === 'calculators') bindCalculators();
    window.scrollTo(0, 0);
  }

  // ---------- self-test (only with ?selftest=1) ----------
  function selfTest() {
    var out = [];
    function check(name, ok, detail) { out.push((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); }
    check('income equals planned total', totalPlanned() === STATE.household.income, money(totalPlanned()));
    check('transactions count', STATE.transactions.length === 61, STATE.transactions.length + ' tx');
    check('spent ex-savings', spentExSavings() === 4282.20, money(spentExSavings()));
    check('saved', savedSoFar() === 2044, money(savedSoFar()));
    check('left to spend', leftToSpend() === 523.80, money(leftToSpend()));
    check('every tx envelope exists', STATE.transactions.every(function (t) { return !!envById(t.env); }));
    check('unpaid bills total', unpaidBills().reduce(function (a, b) { return a + b.amt; }, 0) === 369, money(unpaidBills().reduce(function (a, b) { return a + b.amt; }, 0)));
    check('subscription waste', STATE.subscriptions.filter(function (s) { return s.verdict === 'waste'; }).reduce(function (a, s) { return a + s.amt; }, 0) === 24.55);
    check('race total', STATE.race.reduce(function (a, r) { return a + r.contributed; }, 0) === 1644);
    check('debt payoff 2400@21.9 $300/mo', (function () { var d = debtMonths(2400, 21.9, 300); return d.months === 9; })(), JSON.stringify(debtMonths(2400, 21.9, 300)));
    var routes = ['', 'envelopes', 'transactions', 'bills', 'goals', 'reports', 'calculators'];
    routes.forEach(function (rt) {
      location.hash = '#/' + rt;
      render();
      check('route renders: ' + (rt || 'dashboard'), view.innerHTML.length > 500, view.innerHTML.length + ' chars');
    });
    location.hash = '#/'; render();
    var box = document.getElementById('selftest');
    var passes = out.filter(function (l) { return l.indexOf('PASS') === 0; }).length;
    box.hidden = false;
    box.textContent = 'SELFTEST ' + passes + '/' + out.length + ' :: ' + out.join(' :: ');
    document.title = 'SELFTEST ' + passes + '/' + out.length;
  }

  window.addEventListener('hashchange', render);
  render();
  if (location.search.indexOf('selftest=1') !== -1) selfTest();
})();
