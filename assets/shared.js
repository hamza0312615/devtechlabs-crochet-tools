"use strict";
/* Crochet Calculators by DevTech Labs — shared maths + helpers.
   Pure functions first (unit-testable in Node), browser helpers after. */
var CrochetCalc = {
  /* Blanket: width/length in inches; gauge = stitches & rows per 4 inches.
     Pattern repeat: stitch count must equal multiple*n + extra.
     Starting chain = stitches + turning chain (turning chain NOT counted
     as a stitch: work the first stitch into the chain after the skipped
     turning chains, so you land exactly on the stitch count). */
  blanket: function (o) {
    var stsPerIn = o.stsPer4 / 4, rowsPerIn = o.rowsPer4 / 4;
    var rawSts = o.widthIn * stsPerIn;
    var sts, repeats = null;
    if (o.multiple > 1 || o.extra > 0) {
      var n = (rawSts - o.extra) / o.multiple;
      n = o.roundUp ? Math.ceil(n) : Math.round(n);
      if (n < 1) n = 1;
      repeats = n;
      sts = n * o.multiple + o.extra;
    } else {
      sts = o.roundUp ? Math.ceil(rawSts) : Math.round(rawSts);
    }
    var rows = Math.max(1, Math.round(o.lengthIn * rowsPerIn));
    return {
      rawSts: rawSts, sts: sts, repeats: repeats,
      chain: sts + o.turning, rows: rows,
      finishedW: sts / stsPerIn, finishedL: rows / rowsPerIn
    };
  },
  /* Yarn from a weighed swatch. Areas in sq inches (any consistent unit).
     Exact grams scale by area; exact yards come from the skein label ratio
     (same yarn), then extra %, then buy = rounded UP to whole skeins. */
  yarnSwatch: function (o) {
    var ratio = o.projArea / o.swatchArea;
    var exactG = ratio * o.swatchG;
    return CrochetCalc._yarnFinish(exactG, exactG * o.skeinYd / o.skeinG, o);
  },
  /* Yarn from a yards-per-square-inch estimate (labelled rough on-page). */
  yarnEstimate: function (o) {
    var exactYd = o.projArea * o.ydPerSqIn;
    return CrochetCalc._yarnFinish(exactYd * o.skeinG / o.skeinYd, exactYd, o);
  },
  _yarnFinish: function (exactG, exactYd, o) {
    var f = 1 + o.extraPct / 100;
    var needG = exactG * f, needYd = exactYd * f;
    var buy = Math.max(1, Math.ceil(needYd / o.skeinYd - 1e-9));
    return {
      exactG: exactG, exactYd: exactYd, needG: needG, needYd: needYd,
      buy: buy,
      leftoverYd: buy * o.skeinYd - needYd,
      leftoverG: buy * o.skeinG - needG
    };
  },
  /* Gauge: pattern gauge vs your gauge (per 4 inches), target size inches.
     Fewer stitches per inch = bigger stitches = WIDER fabric if you follow
     the pattern count: resized = size x patternGauge / yourGauge.
     Stitches to work for the target = target x yourGauge / 4. */
  gauge: function (o) {
    var patSts = o.widthIn * o.patStsPer4 / 4;
    var patRows = o.lengthIn * o.patRowsPer4 / 4;
    var resizedW = o.widthIn * o.patStsPer4 / o.yourStsPer4;
    var resizedL = o.lengthIn * o.patRowsPer4 / o.yourRowsPer4;
    return {
      patSts: Math.round(patSts), patRows: Math.round(patRows),
      resizedW: resizedW, resizedL: resizedL,
      widthChangePct: (resizedW / o.widthIn - 1) * 100,
      lengthChangePct: (resizedL / o.lengthIn - 1) * 100,
      stsToWork: Math.round(o.widthIn * o.yourStsPer4 / 4),
      rowsToWork: Math.round(o.lengthIn * o.yourRowsPer4 / 4)
    };
  }
};
if (typeof module !== "undefined" && module.exports) { module.exports = CrochetCalc; }
if (typeof window !== "undefined") {
  window.CrochetCalc = CrochetCalc;
  CrochetCalc.num = function (id) { var el = document.getElementById(id); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) ? v : 0; };
  CrochetCalc.fmt = function (n, d) { return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  CrochetCalc.radio = function (name) { var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ""; };
  CrochetCalc.bind = function (ids, fn) {
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) { el.addEventListener("input", fn); el.addEventListener("change", fn); } });
    document.querySelectorAll('input[type="radio"]').forEach(function (r) { r.addEventListener("change", fn); });
    fn();
  };
  /* Saved project: autosave every calculator input to localStorage on this
     device only (no account, no tracking), restore on return visits. */
  CrochetCalc.savedProject = function (key) {
    var els = Array.prototype.slice.call(document.querySelectorAll(".calc input, .calc select"));
    try {
      var saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved) {
        els.forEach(function (el) {
          if (el.type === "radio") { if (saved[el.name] === el.value) el.checked = true; }
          else if (el.id && saved[el.id] !== undefined) el.value = saved[el.id];
        });
        var note = document.getElementById("saved-note");
        if (note) note.textContent = "Saved project restored from this device. Change anything and it re-saves automatically.";
      }
    } catch (e) { /* localStorage unavailable: calculator still works */ }
    function save() {
      try {
        var data = {};
        els.forEach(function (el) {
          if (el.type === "radio") { if (el.checked) data[el.name] = el.value; }
          else if (el.id) data[el.id] = el.value;
        });
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) { /* ignore */ }
    }
    els.forEach(function (el) { el.addEventListener("input", save); el.addEventListener("change", save); });
    var clear = document.getElementById("clear-saved");
    if (clear) clear.addEventListener("click", function () {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
      clear.textContent = "Saved project cleared — reloading defaults";
      setTimeout(function () { location.reload(); }, 600);
    });
  };
  CrochetCalc.wirePlan = function () {
    var copy = document.getElementById("copy-plan");
    if (copy) copy.addEventListener("click", function () {
      var text = document.getElementById("project-plan").textContent;
      function done() { copy.textContent = "Copied ✓"; setTimeout(function () { copy.textContent = "Copy project plan"; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); } else { fallback(); }
      function fallback() {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { copy.textContent = "Select the plan and copy manually"; }
        document.body.removeChild(ta);
      }
    });
    var print = document.getElementById("print-plan");
    if (print) print.addEventListener("click", function () {
      document.body.classList.add("print-plan");
      window.print();
      setTimeout(function () { document.body.classList.remove("print-plan"); }, 500);
    });
  };
}
