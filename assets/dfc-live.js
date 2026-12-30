/* Practice room, sorter, sentence builder, triage and repair note. Plain JS, offline, no libraries.
   The rules are a teaching model written down in full; nothing here predicts a real person. */
(function () {
  "use strict";
  var WEIGHT = { F: 40, E: 30, R: 30 };
  var MOVE = { J: -25, L: 15, Q: 10, S: 5 };
  var NAME = { F: "names a fact", E: "names the effect", R: "makes a request", J: "judges the person", S: "softens until the point is gone", Q: "asks a question", L: "listens back" };
  var KINDS = ["agreed", "heard", "nice", "broken"];
  var KNAME = { agreed: "Heard, safe, agreed", heard: "Heard, nothing agreed", nice: "Pleasant, not heard", broken: "Not heard, not safe" };
  var KCODE = { agreed: "A", heard: "H", nice: "P", broken: "N" };

  /* ---------- the rules ---------- */
  function start() { return { safety: 60, F: 0, E: 0, R: 0, turn: 0 }; }
  function has(tags, k) { return tags.indexOf(k) >= 0; }
  function msg(s) { return Math.round(s.F * WEIGHT.F + s.E * WEIGHT.E + s.R * WEIGHT.R); }

  function step(s, tags) {
    var n = { safety: s.safety, F: s.F, E: s.E, R: s.R, turn: s.turn + 1 }, why = [];
    var share = has(tags, "S") ? 0 : (has(tags, "J") || s.safety < 40) ? 0.5 : 1;
    ["F", "E", "R"].forEach(function (k) {
      if (!has(tags, k)) return;
      n[k] = Math.max(s[k], share);
      var got = Math.round((n[k] - s[k]) * WEIGHT[k]);
      why.push(NAME[k] + ": message +" + got + (got === 0 ? (share === 0 ? " (softened away)" : " (already landed)") : share === 0.5 ? (has(tags, "J") ? " (half, a judgement came with it)" : " (half, safety was under 40)") : ""));
    });
    var d = 0;
    ["J", "L", "Q", "S"].forEach(function (k) {
      if (has(tags, k)) { d += MOVE[k]; why.push(NAME[k] + ": safety " + (MOVE[k] > 0 ? "+" : "") + MOVE[k]); }
    });
    if (has(tags, "F") || has(tags, "E")) { d -= 5; why.push("hard news is hard to hear: safety -5"); }
    if (s.turn > 0 && !has(tags, "Q") && !has(tags, "L")) { d -= 10; why.push("their reply went unanswered: safety -10"); }
    n.safety = Math.min(100, Math.max(0, s.safety + d));
    return { state: n, why: why };
  }

  function result(s, trace) {
    var m = msg(s), ok = s.R > 0 && m >= 60 && s.safety >= 40;
    return { message: m, safety: s.safety, agreed: ok, outcome: ok ? "agreed" : m >= 60 ? "heard" : s.safety >= 40 ? "nice" : "broken", trace: trace };
  }
  function play(lines) {
    var s = start(), trace = [];
    lines.forEach(function (t) { s = step(s, t).state; trace.push([msg(s), s.safety]); });
    return result(s, trace);
  }

  function allPaths(talk) {
    var out = [];
    (function go(node, key, lines) {
      talk.nodes[node].options.forEach(function (o, i) {
        var k = key + (i + 1), l = lines.concat([o.tags]);
        if (o.next) go(o.next, k, l);
        else { var r = play(l); r.key = k; r.used = Array.prototype.concat.apply([], l); out.push(r); }
      });
    })("open", "", []);
    return out;
  }
  function habitKey(talk, name) {
    var node = "open", key = "";
    while (node) {
      var opts = talk.nodes[node].options, best = 0, top = -99;
      opts.forEach(function (o, i) {
        var v = name === "soft" ? +has(o.tags, "S") : name === "blunt" ? +has(o.tags, "J") :
          (has(o.tags, "J") || has(o.tags, "S") || has(o.tags, "L") || has(o.tags, "Q")) ? -9 : o.tags.length;
        if (v > top) { top = v; best = i; }
      });
      key += best + 1; node = opts[best].next;
    }
    return key;
  }
  function openKind(tags) { return has(tags, "S") ? "soft" : has(tags, "J") ? "blunt" : "plain"; }
  function count(rs) { var n = {}; KINDS.forEach(function (k) { n[k] = 0; }); rs.forEach(function (r) { n[r.outcome]++; }); return n; }
  function bestKeys(rs) {
    var top = -1; function v(r) { return (r.agreed ? 1000 : 0) + r.message + r.safety; }
    rs.forEach(function (r) { top = Math.max(top, v(r)); });
    return rs.filter(function (r) { return v(r) === top; }).map(function (r) { return r.key; });
  }
  function canon(talks) {
    var out = { talks: {}, all: null, opening: { plain: { paths: 0, agreed: 0 }, soft: { paths: 0, agreed: 0 }, blunt: { paths: 0, agreed: 0 } } }, every = [];
    out.carried = { broken_with_judgement: 0, agreed_with_judgement: 0, agreed_with_question_or_listening: 0 };
    talks.forEach(function (t) {
      var rs = allPaths(t), by = {}, hab = {};
      rs.forEach(function (r) {
        by[r.key] = r; every.push(r);
        var o = out.opening[openKind(t.nodes.open.options[+r.key[0] - 1].tags)];
        o.paths++; if (r.agreed) o.agreed++;
        if (r.outcome === "broken" && has(r.used, "J")) out.carried.broken_with_judgement++;
        if (r.agreed && has(r.used, "J")) out.carried.agreed_with_judgement++;
        if (r.agreed && (has(r.used, "Q") || has(r.used, "L"))) out.carried.agreed_with_question_or_listening++;
      });
      ["soft", "blunt", "facts"].forEach(function (h) { hab[h] = by[habitKey(t, h)]; });
      rs.forEach(function (r) { delete r.used; });
      out.talks[t.id] = { count: rs.length, outcomes: count(rs), best: bestKeys(rs), habits: hab, paths: by };
    });
    out.all = { count: every.length, outcomes: count(every) };
    return out;
  }

  var API = { play: play, step: step, start: start, allPaths: allPaths, habitKey: habitKey, canon: canon };
  if (typeof module !== "undefined") { module.exports = API; return; }
  window.DFC_LIVE = API;

  /* ---------- small DOM helpers ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function btn(txt, cls, fn) { var b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function tagRow(tags) {
    var r = el("span", "dfc-tags");
    if (!tags.length) r.appendChild(el("span", "dfc-tag", "carries none of the seven"));
    tags.forEach(function (t) { r.appendChild(el("span", "dfc-tag t" + t, NAME[t])); });
    return r;
  }
  function gauge(label, value, line, words) {
    var g = el("div", "dfc-gauge"), top = el("div", "dfc-gtop"), bar = el("div", "dfc-bar"), f = el("i"), m = el("u");
    add(top, el("span", "", label), el("b", "", String(value)));
    f.style.width = value + "%"; if (value < line) f.className = "low"; m.style.left = line + "%";
    add(bar, f, m); add(g, top, bar, el("span", "dfc-gword", words)); return g;
  }
  function readings(m, s, agreed, done) {
    var r = el("div", "dfc-read");
    add(r, gauge("Message received", m, 60, m >= 60 ? "received (60 or more)" : "not received yet (needs 60)"),
      gauge("How safe they feel", s, 40, s >= 40 ? "safe enough to listen (40 or more)" : "defending (under 40)"));
    var g = el("div", "dfc-gauge"), top = el("div", "dfc-gtop");
    add(top, el("span", "", "Agreed next step"), el("b", "", agreed ? "Yes" : done ? "No" : "Not yet"));
    add(g, top, el("span", "dfc-gword", "needs a request, message 60, safety 40")); r.appendChild(g);
    return r;
  }
  function rulesTable() {
    var d = el("details", "dfc-rules"), t = el("table", "dfc-rtab"), b = el("tbody");
    add(d, el("summary", "", "The full rule set (all of it)"));
    [["Names a fact", "message +40, safety -5"], ["Names the effect", "message +30, safety -5 (one -5 per line, even with a fact)"],
      ["Makes a request", "message +30"], ["Judges the person", "safety -25, and whatever else is in the line lands at half"],
      ["Softens until the point is gone", "safety +5, and whatever else is in the line lands at zero"],
      ["Asks a question", "safety +10"], ["Listens back", "safety +15"],
      ["Their reply goes unanswered", "from your second line on: safety -10 if the line neither asks nor listens back"],
      ["They are defending", "while safety is under 40, a line lands at half"],
      ["Same part twice", "counts once, at its best landing"],
      ["Start and end", "message starts at 0, safety at 60. Received means 60. Safe enough means 40. A next step needs a request that landed plus both."]
    ].forEach(function (r) { var tr = el("tr"); add(tr, el("th", "", r[0]), el("td", "", r[1])); b.appendChild(tr); });
    t.appendChild(b); d.appendChild(t);
    d.appendChild(el("p", "dfc-small", "Computed: every reading, from the tags and these rules. Assumed: the points, the start values, the two lines at 60 and 40, the tags on each sentence and the scenes. They are teaching choices, not measurements of people."));
    return d;
  }

  /* ---------- the practice room ---------- */
  function room(root, talks) {
    var talk = talks[0], picks = [], peek = false;
    var bar = el("div", "dfc-pick"), stage = el("div", "dfc-stage"), read = el("div"), ctl = el("div", "dfc-ctl"), map = el("div", "dfc-map");
    add(root, el("h4", "dfc-h", "The practice room"),
      el("p", "dfc-small", "A teaching model of the rules listed below. It is not a prediction of what a real person will do."), bar, read, stage, ctl, map, rulesTable());

    function walk() {
      var node = "open", s = start(), rows = [];
      picks.forEach(function (i) {
        var nd = talk.nodes[node], o = nd.options[i], st = step(s, o.tags);
        rows.push({ says: nd.says, opt: o, why: st.why, m: msg(st.state), s: st.state.safety }); s = st.state; node = o.next;
      });
      return { node: node, state: s, rows: rows };
    }
    function set(key) { picks = key.split("").map(function (c) { return +c - 1; }); draw(); }
    function draw() {
      var w = walk(), done = !w.node, r = result(w.state, []);
      bar.textContent = ""; talks.forEach(function (t) {
        var b = btn(t.name, "dfc-chip" + (t === talk ? " on" : ""), function () { talk = t; picks = []; draw(); }); b.setAttribute("aria-pressed", t === talk); bar.appendChild(b);
      });
      read.textContent = ""; read.appendChild(readings(r.message, r.safety, r.agreed, done));
      stage.textContent = "";
      add(stage, el("p", "dfc-scene", talk.scene + " " + talk.who + " is " + talk.role + ". (Constructed scene.)"));
      w.rows.forEach(function (x) {
        add(stage, add(el("div", "dfc-them"), el("b", "", talk.who), el("span", "", x.says)));
        var y = add(el("div", "dfc-you"), el("b", "", "You"), el("span", "", x.opt.text), tagRow(x.opt.tags));
        y.appendChild(el("span", "dfc-why", x.why.join(". ") + ". Now message " + x.m + ", safety " + x.s + ".")); stage.appendChild(y);
      });
      if (!done) {
        add(stage, add(el("div", "dfc-them"), el("b", "", talk.who), el("span", "", talk.nodes[w.node].says)), el("p", "dfc-ask", "Your line " + (picks.length + 1) + " of 3. What do you say?"));
        talk.nodes[w.node].options.forEach(function (o, i) {
          var b = btn("", "dfc-line", function () { picks.push(i); draw(); });
          add(b, el("span", "", o.text), peek ? tagRow(o.tags) : null); stage.appendChild(b);
        });
      } else {
        var v = el("div", "dfc-end k-" + r.outcome); v.setAttribute("role", "status");
        add(v, el("b", "", KNAME[r.outcome]), el("span", "", talk.ends[r.outcome])); stage.appendChild(v);
      }
      ctl.textContent = "";
      add(ctl, btn("Start again", "btn", function () { picks = []; draw(); }));
      if (picks.length) ctl.appendChild(btn("Take back one line", "btn", function () { picks.pop(); draw(); }));
      add(ctl, btn(peek ? "Hide the tags" : "Show the tags before I choose", "btn", function () { peek = !peek; draw(); }));
      var h = el("div", "dfc-habits"); h.appendChild(el("span", "dfc-lab", "Watch a habit play all three lines"));
      [["soft", "Soft every time"], ["blunt", "Blunt every time"], ["facts", "Facts only, never listen"]].forEach(function (x) {
        h.appendChild(btn(x[1], "dfc-chip worse", function () { set(habitKey(talk, x[0])); }));
      });
      h.appendChild(btn("Plain, then listen", "dfc-chip good", function () { set(bestKeys(allPaths(talk))[0]); }));
      ctl.appendChild(h);
      drawMap();
    }
    function drawMap() {
      var rs = allPaths(talk), n = count(rs), now = picks.map(function (i) { return i + 1; }).join("");
      map.textContent = "";
      add(map, el("span", "dfc-lab", "All " + rs.length + " ways this talk can go, grouped by your first line"));
      talk.nodes.open.options.forEach(function (o, i) {
        var mine = rs.filter(function (r) { return +r.key[0] === i + 1; }), row = el("div", "dfc-mrow"), cells = el("div", "dfc-cells");
        add(row, el("span", "dfc-mlab", "First line " + (i + 1) + ", " + openKind(o.tags)));
        mine.forEach(function (r) {
          var b = btn(KCODE[r.outcome], "dfc-cell k-" + r.outcome + (r.key === now ? " now" : ""), function () { set(r.key); });
          b.title = KNAME[r.outcome] + ", message " + r.message + ", safety " + r.safety; b.setAttribute("aria-label", "Path " + r.key + ": " + b.title); cells.appendChild(b);
        });
        add(row, cells); map.appendChild(row);
      });
      var lg = el("div", "dfc-legend");
      KINDS.forEach(function (k) { lg.appendChild(add(el("span"), el("i", "dfc-cell k-" + k, KCODE[k]), document.createTextNode(KNAME[k] + ": " + n[k]))); });
      add(map, lg, el("p", "dfc-small", "Press any square to replay that path. The counts describe the lines written for this scene. They are not chances."));
    }
    API.room = { set: function (id, key) { talk = talks.filter(function (t) { return t.id === id; })[0]; set(key || ""); }, picks: function () { return picks.slice(); } };
    draw();
  }

  /* ---------- your own conversation ---------- */
  function own(root) {
    var lines = [["", []], ["", []], ["", []]], out = el("div");
    var ask = ["Your first line", "They react. Your second line", "Your last line"];
    add(root, el("h4", "dfc-h", "Your own three lines, on the same rules"), el("p", "dfc-small", "Type your lines, then tick what each one really carries. Be strict. Nothing you type is saved or sent: it is gone when you close the page."));
    lines.forEach(function (l, i) {
      var box = el("div", "dfc-own"), ta = el("textarea"), lab = el("label", "dfc-lab", ask[i]), ticks = el("div", "dfc-ticks"), flag = el("p", "dfc-flag");
      ta.rows = 2; ta.id = "dfc-own-" + i; lab.htmlFor = ta.id;
      ta.addEventListener("input", function () { l[0] = ta.value; flag.textContent = flags(ta.value); });
      Object.keys(NAME).forEach(function (k) {
        var c = el("input"), w = el("label", "dfc-tick"); c.type = "checkbox";
        c.addEventListener("change", function () { l[1] = l[1].filter(function (x) { return x !== k; }); if (c.checked) l[1].push(k); draw(); });
        add(w, c, document.createTextNode(NAME[k])); ticks.appendChild(w);
      });
      add(box, lab, ta, flag, ticks); root.appendChild(box);
    });
    root.appendChild(out);
    function draw() {
      out.textContent = "";
      var r = play(lines.map(function (l) { return l[1]; })), any = lines.some(function (l) { return l[1].length; });
      if (!any) { out.appendChild(el("p", "dfc-small", "Tick at least one box to see the readings.")); return; }
      out.appendChild(readings(r.message, r.safety, r.agreed, true));
      var tags = lines.reduce(function (a, l) { return a.concat(l[1]); }, []), todo = [];
      if (!has(tags, "F")) todo.push("No line names a fact. What would a camera have recorded?");
      if (!has(tags, "E")) todo.push("No line names the effect. What did it cost, and whom?");
      if (!has(tags, "R")) todo.push("No line makes a request. What do you want to be different on Monday?");
      if (!has(tags, "L") && !has(tags, "Q")) todo.push("No line asks or listens back. You planned a speech, not a talk.");
      if (has(tags, "J")) todo.push("One line judges the person. Replace it with what they did.");
      if (has(tags, "S")) todo.push("One line softens the point away. Say it again without the cushion.");
      var ul = el("ul", "dfc-todo"); (todo.length ? todo : ["All three parts are there, and you left room for them to answer. Now say it out loud, twice."]).forEach(function (t) { ul.appendChild(el("li", "", t)); });
      out.appendChild(ul);
    }
    draw();
  }

  /* ---------- word flags, sorter, builders, triage ---------- */
  function flags(t) {
    var hit = [];
    [[/\b(always|never|every time|constantly)\b/i, "is rarely true, so they will argue with the word"],
      [/\byou(?:'re| are)\s+(?:so |very |too |just |really |a )?(?!going|not here|due|on\b|in\b|the\b)[a-z]+/i, "may describe the person. Say what they did"],
      [/\b(careless|lazy|rude|selfish|unprofessional|sloppy|arrogant|difficult)\b/i, "is a judgement word"],
      [/\b(just|maybe|a (?:tiny |little )?bit|sort of|kind of|never mind)\b/i, "may be a cushion. Read it without"]
    ].forEach(function (p) { var m = t.match(p[0]); if (m) hit.push("\"" + m[0] + "\" " + p[1] + "."); });
    return hit.join(" ");
  }
  API.flags = flags;

  function sorter(root, deck) {
    var at = 0, right = 0, box = el("div"), score = el("p", "dfc-small");
    add(root, el("h4", "dfc-h", deck.title), el("p", "dfc-small", deck.intro), box, score);
    function draw() {
      box.textContent = "";
      score.textContent = at + " of " + deck.items.length + " sorted, " + right + " right first time.";
      if (at >= deck.items.length) { add(box, el("p", "dfc-big", right + " of " + deck.items.length), btn("Sort them again", "btn", function () { at = 0; right = 0; draw(); })); return; }
      var it = deck.items[at], row = el("div", "dfc-pick"), told = el("p", "dfc-told"), tried = false; told.setAttribute("role", "status");
      if (it.cue) box.appendChild(el("p", "dfc-cue", it.cue));
      add(box, el("p", "dfc-big", it.text), row, told);
      deck.kinds.forEach(function (k, i) {
        var b = btn(k, "dfc-chip", function () {
          if (row.classList.contains("done")) return;
          if (i === it.is) { if (!tried) right++; b.classList.add("on"); row.classList.add("done"); told.textContent = it.why; at++; score.textContent = at + " of " + deck.items.length + " sorted, " + right + " right first time."; box.appendChild(btn(at < deck.items.length ? "Next line" : "See the total", "btn primary", draw)); }
          else { tried = true; b.classList.add("off"); told.textContent = "Not that one. " + deck.hint; }
        }); row.appendChild(b);
      });
    }
    draw();
  }

  function fields(root, defs, change) {
    var v = {};
    defs.forEach(function (d) {
      var w = el("div", "dfc-field"), l = el("label", "dfc-lab", d.label), i = el(d.long ? "textarea" : "input"); i.id = "dfc-f-" + d.id; l.htmlFor = i.id; i.value = d.value; v[d.id] = d.value; if (d.long) i.rows = 2;
      i.addEventListener("input", function () { v[d.id] = i.value; change(v); });
      if (d.toggle) { var c = el("input"); c.type = "checkbox"; c.checked = d.on; v["_" + d.id] = d.on; c.setAttribute("aria-label", "Include: " + d.label); c.addEventListener("change", function () { v["_" + d.id] = c.checked; change(v); }); l.insertBefore(c, l.firstChild); }
      add(w, l, i); if (d.note) w.appendChild(el("span", "dfc-small", d.note)); root.appendChild(w);
    });
    change(v); return v;
  }
  function copyBox(getText) {
    var b = btn("Copy", "btn primary", function () {
      var t = getText(), done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); };
      function old() { var a = el("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); done(); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
    }); return b;
  }
  function dot(t) { t = t.trim(); return !t ? "" : /[.?!]$/.test(t) ? t : t + "."; }

  function builder(root) {
    var out = el("div", "dfc-out"), p = el("p", "dfc-big"), f = el("p", "dfc-flag"), form = el("div", "dfc-form");
    add(root, el("h4", "dfc-h", "Sentence builder"), el("p", "dfc-small", "The example is a constructed scene. Type over it with your own. Nothing is saved or sent."), form);
    function change(v) {
      var when = v.when.trim(), first = when && v.what.trim() && !/[.?!,]$/.test(when) ? when + ", " + dot(v.what) : [dot(v.when), dot(v.what)].filter(Boolean).join(" ");
      p.textContent = [first, dot(v.effect), dot(v.ask)].filter(Boolean).join(" ");
      var t = flags(p.textContent), miss = []; ["when", "what", "effect", "ask"].forEach(function (k) { if (!v[k].trim()) miss.push({ when: "when", what: "what happened", effect: "the effect", ask: "the question" }[k]); });
      f.textContent = (miss.length ? "Still empty: " + miss.join(", ") + ". " : "") + (t || (miss.length ? "" : "No judgement words found. The check only knows a short word list, so read it aloud too."));
    }
    fields(form, [
      { id: "when", label: "1. When and where", value: "In Tuesday's client call" },
      { id: "what", label: "2. What happened (a camera could film it)", value: "I started the budget slide and you spoke before I finished, twice" },
      { id: "effect", label: "3. The effect", value: "The client asked you the questions, and I lost the thread" },
      { id: "ask", label: "4. A real question", value: "What was going on for you?" }], change);
    add(out, p, f, copyBox(function () { return p.textContent; })); root.appendChild(out);
  }

  function repair(root) {
    var out = el("div", "dfc-out"), p = el("p", "dfc-big"), f = el("p", "dfc-flag"), form = el("div", "dfc-form");
    add(root, el("h4", "dfc-h", "Repair note builder"), el("p", "dfc-small", "Six parts from the apology research. Switch parts on and off and read what is left. The example is a constructed scene."), form);
    var ids = ["own", "fix", "again", "sorry", "why", "pardon"];
    function change(v) {
      var on = ids.filter(function (k) { return v["_" + k] && v[k].trim(); });
      p.textContent = on.map(function (k) { return dot(v[k]); }).join(" ") || "(empty)";
      var n = []; if (on.indexOf("own") < 0) n.push("Nobody has said \"I did this\" yet."); if (on.indexOf("fix") < 0) n.push("There is no repair, only words.");
      if (on.indexOf("pardon") >= 0) n.push("Asking for forgiveness gives them a task. It was rated lowest in both studies.");
      if (/\b(but|if (?:you|anyone|i))\b/i.test(p.textContent)) n.push("There is a \"but\" or an \"if\" in it. Read it as they will.");
      f.textContent = n.join(" ") || "It owns the act and offers a repair. Check that the repair is one you can keep.";
    }
    fields(form, [
      { id: "own", label: "Say what you did, as yours", toggle: 1, on: true, value: "I told the group about your move before you had told your team" },
      { id: "fix", label: "Offer a repair", toggle: 1, on: true, value: "I have asked the group to hold it, and I am free at ten to help you tell your team today" },
      { id: "again", label: "Say what will be different", toggle: 1, on: true, value: "From now on I will ask you what is still private" },
      { id: "sorry", label: "Say you regret it", toggle: 1, on: true, value: "I am sorry" },
      { id: "why", label: "Explain, briefly", toggle: 1, on: false, value: "I thought the news was already out, and I did not check" },
      { id: "pardon", label: "Ask for forgiveness", toggle: 1, on: false, value: "Please forgive me" }], change);
    add(out, p, f, copyBox(function () { return p.textContent; })); root.appendChild(out);
  }

  function triageRule(a) {
    if (a[0]) return ["Do not handle this alone", "Harm, harassment, discrimination, safety or the law goes to HR, a manager you trust or a professional. Write down what happened and when. A private talk is the wrong tool."];
    if (!a[1] && !a[2]) return ["Let it go, on purpose", "It happened once and it changes nothing. Decide that, then stop carrying it."];
    if (!a[3]) return ["Find the fact first", "You have a feeling and no example yet. Note the next time it happens: when, what, effect. Then decide."];
    if (a[4]) return ["Wait a day, not a month", "Put a time in the calendar now, for tomorrow or the day after. Then write your first line."];
    return ["Have the talk this week", "You have a fact, it matters, and you are calm enough. Waiting only adds to the pile."];
  }
  API.triage = function (a) { return triageRule(a)[0]; };
  function triage(root) {
    var a = [false, false, false, false, false], out = el("div", "dfc-end k-heard"), list = el("div", "dfc-tri"); out.setAttribute("role", "status");
    add(root, el("h4", "dfc-h", "Should you raise it?"), el("p", "dfc-small", "Tick what is true. Five questions and a short fixed rule: a prompt for your own judgement, not a verdict."), list, out);
    ["Someone could be harmed, or it is about harassment, discrimination, safety or the law", "It has happened more than once", "It changes the work, or how you treat this person", "I can name one thing they did or said, with a day", "I am still too angry or upset to listen"].forEach(function (q, i) {
      var c = el("input"), l = el("label", "dfc-tick"); c.type = "checkbox"; c.addEventListener("change", function () { a[i] = c.checked; draw(); }); add(l, c, document.createTextNode(q)); list.appendChild(l);
    });
    function draw() { var r = triageRule(a); out.textContent = ""; out.className = "dfc-end " + (a[0] ? "k-broken" : "k-heard"); add(out, el("b", "", r[0]), el("span", "", r[1])); }
    draw();
  }

  var DECKS = {
    "dfc-sort": { title: "Judgement or fact?", intro: "Ten lines people really say at work, all constructed. A fact is something a camera or a log could show. Sort each one.", hint: "Could a camera or a log show it?", kinds: ["Fact", "Judgement", "Guess about intent"], items: [
      { text: "You were careless with the report.", is: 1, why: "Careless is a verdict on the person. The fact might be: page four has last month's total." },
      { text: "Page four has last month's total on it.", is: 0, why: "Anyone can open page four. There is nothing to argue about." },
      { text: "You did not reply to my message on Tuesday.", is: 0, why: "The message log shows it. Why they did not reply is a separate question." },
      { text: "You ignored my message on Tuesday.", is: 2, why: "Ignored says they saw it and chose not to answer. You know only that no reply came." },
      { text: "You are always late.", is: 1, why: "Always is a verdict in numbers. Two late starts, with days, is a fact." },
      { text: "You wanted to make me look bad in there.", is: 2, why: "That is a story about their mind. Say what they did, what it cost you, then ask." },
      { text: "You joined at ten past nine on Monday and Wednesday.", is: 0, why: "Two days, two times. It sounds smaller than \"always late\", and it is much harder to wave away." },
      { text: "Your tone was unprofessional.", is: 1, why: "Unprofessional is a label. What were the words? How loud? Quote it if you can." },
      { text: "You spoke while I was still on my second slide.", is: 0, why: "A recording would show it. No label is needed." },
      { text: "You left me out because you do not trust me.", is: 2, why: "Left out may be a fact: there was no invitation. The reason is a guess until you ask." }] },
    "dfc-reply": { title: "Do they feel heard?", intro: "They are upset. You answer. Does your answer listen back, defend you, or jump to a fix? All lines are constructed.", hint: "Whose turn does the line take: theirs or yours?", kinds: ["Listens back", "Defends", "Fixes too soon"], items: [
      { cue: "\"I stayed until nine to finish that.\"", text: "I only said it because the client was waiting.", is: 1, why: "True, perhaps. But it answers for you, and their nine o'clock is still lying on the table." },
      { cue: "\"I stayed until nine to finish that.\"", text: "You gave it your whole evening, and the first thing you heard was what was wrong.", is: 0, why: "It gives their point back in plain words. They can now correct it or go on." },
      { cue: "\"Nobody told me the plan had changed.\"", text: "Let us set up a shared calendar.", is: 2, why: "It may be a good fix. It arrives before they have finished telling you the problem." },
      { cue: "\"Nobody told me the plan had changed.\"", text: "So you worked for two days on a plan we had already dropped?", is: 0, why: "It checks the cost with them. If you have it wrong, they will tell you, and that helps." },
      { cue: "\"It feels like my work never counts here.\"", text: "That is not true, we value everyone.", is: 1, why: "It argues with a feeling. They now have to prove it to you." },
      { cue: "\"It feels like my work never counts here.\"", text: "Is there one time you have in mind?", is: 0, why: "A question that asks for their example takes them seriously and finds the fact." },
      { cue: "(They have gone quiet.)", text: "Anyway, I will send you a template.", is: 2, why: "The silence was an answer. The template walks past it." },
      { cue: "(They have gone quiet.)", text: "I have said a lot. Take a moment, I am not in a hurry.", is: 0, why: "It names the quiet and leaves room. No guess about what the quiet means." }] }
  };

  function mount(id, fn, arg) { var r = document.getElementById(id); if (r) { r.classList.add("dfc-box"); fn(r, arg); } }
  mount("dfc-room", room, window.DFC_TALKS);
  mount("dfc-own", own);
  mount("dfc-sort", sorter, DECKS["dfc-sort"]);
  mount("dfc-reply", sorter, DECKS["dfc-reply"]);
  mount("dfc-build", builder);
  mount("dfc-repair", repair);
  mount("dfc-triage", triage);
})();
