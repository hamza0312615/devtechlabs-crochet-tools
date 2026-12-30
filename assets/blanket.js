"use strict";
(function () {
  var C = window.CrochetCalc;
  var PRESETS = { baby: [30, 36], throw: [50, 60], twin: [66, 90], queen: [90, 100] };
  var TURNING = { sc: 1, hdc: 2, dc: 3, tr: 4 };
  var STITCH_NAME = { sc: "single crochet", hdc: "half double crochet", dc: "double crochet", tr: "treble crochet" };
  var prevUnit = null;
  function unit() { return C.radio("units") || "in"; }
  function toIn(v) { return unit() === "cm" ? v / 2.54 : v; }
  function fmtSize(inches) {
    return C.fmt(inches, 1) + " in (" + C.fmt(inches * 2.54, 0) + " cm)";
  }
  function calc() {
    var u = unit();
    if (prevUnit && prevUnit !== u) {
      ["width", "length"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "cm" ? v * 2.54 : v / 2.54) * 10) / 10;
      });
      ["gauge-sts", "gauge-rows"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "cm" ? v * 10 / 10.16 : v * 10.16 / 10) * 10) / 10;
      });
    }
    prevUnit = u;
    document.querySelectorAll("[data-unit]").forEach(function (s) { s.textContent = u === "cm" ? "cm" : "inches"; });
    document.querySelectorAll("[data-gauge-basis]").forEach(function (s) { s.textContent = u === "cm" ? "10 cm" : "4 inches"; });

    var preset = document.getElementById("preset").value;
    var wIn = toIn(C.num("width")), lIn = toIn(C.num("length"));
    var stsPer4 = u === "cm" ? C.num("gauge-sts") * 10.16 / 10 : C.num("gauge-sts");
    var rowsPer4 = u === "cm" ? C.num("gauge-rows") * 10.16 / 10 : C.num("gauge-rows");
    var stitch = document.getElementById("stitch").value;
    var multiple = Math.max(1, Math.round(C.num("multiple") || 1));
    var extra = Math.max(0, Math.round(C.num("extra")));
    var roundUp = document.getElementById("rounding").value === "up";
    if (!(wIn > 0 && lIn > 0 && stsPer4 > 0 && rowsPer4 > 0)) return;
    var r = C.blanket({ widthIn: wIn, lengthIn: lIn, stsPer4: stsPer4, rowsPer4: rowsPer4, multiple: multiple, extra: extra, turning: TURNING[stitch], roundUp: roundUp });

    document.getElementById("r-chain").textContent = "Chain " + C.fmt(r.chain, 0) + " to start";
    var sub = C.fmt(r.sts, 0) + " stitches per row (" + STITCH_NAME[stitch] + "), " + C.fmt(r.rows, 0) + " rows. The chain is your " +
      C.fmt(r.sts, 0) + " stitches plus a " + TURNING[stitch] + "-chain turning chain, which does not count as a stitch here.";
    if (r.repeats !== null) sub += " That is " + r.repeats + " repeats of " + multiple + (extra ? " + " + extra + " extra" : "") + ", rounded from " + C.fmt(r.rawSts, 1) + " stitches to fit your pattern repeat.";
    document.getElementById("r-sub").textContent = sub;
    document.getElementById("r-sts").textContent = C.fmt(r.sts, 0);
    document.getElementById("r-rows").textContent = C.fmt(r.rows, 0);
    document.getElementById("r-finished").textContent = fmtSize(r.finishedW) + " × " + fmtSize(r.finishedL);
    var diffW = r.finishedW - wIn, diffL = r.finishedL - lIn;
    document.getElementById("r-check").textContent =
      "Finished-size check: at your gauge this works out to " + fmtSize(r.finishedW) + " wide × " + fmtSize(r.finishedL) + " long" +
      (Math.abs(diffW) < 0.05 && Math.abs(diffL) < 0.05 ? " — right on your target." :
        " — " + C.fmt(Math.abs(diffW), 1) + " in " + (diffW > 0 ? "wider" : "narrower") + " and " + C.fmt(Math.abs(diffL), 1) + " in " + (diffL > 0 ? "longer" : "shorter") + " than target, because stitches and pattern repeats come in whole numbers. A border can take up a small difference; a big one means re-checking your swatch.") +
      " Measure again after 4–5 rows: if the width is already off, your real gauge differs from your swatch and it is cheaper to restart now than at row 80.";

    var presetLabel = preset === "custom" ? "Custom size" : preset.charAt(0).toUpperCase() + preset.slice(1) + " blanket";
    document.getElementById("project-plan").textContent =
      "CROCHET BLANKET PLAN — crochet.devtechlabs.xyz\n" +
      presetLabel + ": target " + fmtSize(wIn) + " × " + fmtSize(lIn) + ", " + STITCH_NAME[stitch] + "\n" +
      "Gauge (from my swatch): " + C.fmt(C.num("gauge-sts"), 1) + " sts × " + C.fmt(C.num("gauge-rows"), 1) + " rows per " + (u === "cm" ? "10 cm" : "4 inches") + "\n" +
      (multiple > 1 || extra > 0 ? "Pattern repeat: multiple of " + multiple + (extra ? " + " + extra : "") + " (" + r.repeats + " repeats)\n" : "") +
      "Starting chain: " + C.fmt(r.chain, 0) + " (" + C.fmt(r.sts, 0) + " sts + " + TURNING[stitch] + " turning chain, not counted as a stitch)\n" +
      "Rows: " + C.fmt(r.rows, 0) + " rows of " + C.fmt(r.sts, 0) + " sts\n" +
      "Finished size check: " + fmtSize(r.finishedW) + " × " + fmtSize(r.finishedL) + "\n" +
      "Next: work out yarn with the yarn calculator, and buy it all in one dye lot.";
  }
  document.getElementById("preset").addEventListener("change", function () {
    var p = PRESETS[this.value];
    if (p) {
      var f = unit() === "cm" ? 2.54 : 1;
      document.getElementById("width").value = Math.round(p[0] * f);
      document.getElementById("length").value = Math.round(p[1] * f);
    }
    calc();
  });
  ["width", "length"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      document.getElementById("preset").value = "custom";
    });
  });
  C.savedProject("crochet-blanket-project");
  C.bind(["width", "length", "gauge-sts", "gauge-rows", "stitch", "multiple", "extra", "rounding"], calc);
  C.wirePlan();
})();
