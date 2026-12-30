"use strict";
(function () {
  var C = window.CrochetCalc;
  var prevUnit = null;
  function unit() { return C.radio("units") || "in"; }
  function toIn(v) { return unit() === "cm" ? v / 2.54 : v; }
  function fmtSize(inches) { return C.fmt(inches, 1) + " in (" + C.fmt(inches * 2.54, 0) + " cm)"; }
  function hookAdvice(yours, pattern, what) {
    var diff = (yours / pattern - 1) * 100;
    if (Math.abs(diff) <= 3) return "Your " + what + " gauge is within about 3% of the pattern — close enough for blankets, scarves and most wearables with ease. Swatch once more after blocking to confirm.";
    if (yours < pattern) return "You get fewer " + what + " than the pattern in the same width, so your stitches are bigger and the fabric comes out larger. To match the pattern gauge, try a SMALLER hook and swatch again. (Direction only — how much smaller depends on your yarn and tension, so change one hook size at a time.)";
    return "You get more " + what + " than the pattern in the same width, so your stitches are smaller and the fabric comes out smaller. To match the pattern gauge, try a BIGGER hook and swatch again. (Direction only — how much bigger depends on your yarn and tension, so change one hook size at a time.)";
  }
  function calc() {
    var u = unit();
    if (prevUnit && prevUnit !== u) {
      ["width", "length"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "cm" ? v * 2.54 : v / 2.54) * 10) / 10;
      });
      ["pat-sts", "pat-rows", "your-sts", "your-rows"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "cm" ? v * 10 / 10.16 : v * 10.16 / 10) * 10) / 10;
      });
    }
    prevUnit = u;
    document.querySelectorAll("[data-unit]").forEach(function (s) { s.textContent = u === "cm" ? "cm" : "inches"; });
    document.querySelectorAll("[data-gauge-basis]").forEach(function (s) { s.textContent = u === "cm" ? "10 cm" : "4 inches"; });

    var f = u === "cm" ? 10.16 / 10 : 1;
    var patSts = C.num("pat-sts") * f, patRows = C.num("pat-rows") * f;
    var yourSts = C.num("your-sts") * f, yourRows = C.num("your-rows") * f;
    var wIn = toIn(C.num("width")), lIn = toIn(C.num("length"));
    if (!(patSts > 0 && patRows > 0 && yourSts > 0 && yourRows > 0 && wIn > 0 && lIn > 0)) return;
    var r = C.gauge({ patStsPer4: patSts, patRowsPer4: patRows, yourStsPer4: yourSts, yourRowsPer4: yourRows, widthIn: wIn, lengthIn: lIn });

    var wider = r.widthChangePct >= 0;
    document.getElementById("r-head").textContent =
      "Following the pattern count, yours comes out " + C.fmt(Math.abs(r.widthChangePct), 0) + "% " + (wider ? "wider" : "narrower");
    document.getElementById("r-sub").textContent =
      "The pattern's " + C.fmt(r.patSts, 0) + " stitches make " + fmtSize(wIn) + " at pattern gauge, but " + fmtSize(r.resizedW) +
      " at yours. To hit the target size at your gauge instead, work " + C.fmt(r.stsToWork, 0) + " stitches and " + C.fmt(r.rowsToWork, 0) +
      " rows (the pattern count is " + C.fmt(r.patSts, 0) + " stitches × " + C.fmt(r.patRows, 0) + " rows). If the stitch pattern has a repeat, round " +
      C.fmt(r.stsToWork, 0) + " to the nearest valid repeat count with the blanket calculator.";
    document.getElementById("r-resized").textContent = fmtSize(r.resizedW) + " × " + fmtSize(r.resizedL);
    document.getElementById("r-work").textContent = C.fmt(r.stsToWork, 0) + " sts × " + C.fmt(r.rowsToWork, 0) + " rows";
    document.getElementById("r-pattern").textContent = C.fmt(r.patSts, 0) + " sts × " + C.fmt(r.patRows, 0) + " rows";
    document.getElementById("r-advice").textContent =
      hookAdvice(yourSts, patSts, "stitches") + " " + hookAdvice(yourRows, patRows, "rows") +
      " For a blanket, matching stitch gauge matters most — length can usually be fixed by working more or fewer rows.";

    document.getElementById("project-plan").textContent =
      "GAUGE PLAN — crochet.devtechlabs.xyz\n" +
      "Pattern gauge: " + C.fmt(C.num("pat-sts"), 1) + " sts × " + C.fmt(C.num("pat-rows"), 1) + " rows per " + (u === "cm" ? "10 cm" : "4 inches") + "\n" +
      "My gauge: " + C.fmt(C.num("your-sts"), 1) + " sts × " + C.fmt(C.num("your-rows"), 1) + " rows per " + (u === "cm" ? "10 cm" : "4 inches") + "\n" +
      "Target size: " + fmtSize(wIn) + " × " + fmtSize(lIn) + "\n" +
      "If I follow the pattern count (" + C.fmt(r.patSts, 0) + " sts × " + C.fmt(r.patRows, 0) + " rows) it comes out " + fmtSize(r.resizedW) + " × " + fmtSize(r.resizedL) + "\n" +
      "To hit the target at my gauge: work " + C.fmt(r.stsToWork, 0) + " sts × " + C.fmt(r.rowsToWork, 0) + " rows\n" +
      "Hook direction: " + (yourSts < patSts ? "smaller hook to match pattern gauge" : yourSts > patSts ? "bigger hook to match pattern gauge" : "gauge already matches") + " — or keep my hook and use the adjusted counts above.";
  }
  C.savedProject("crochet-gauge-project");
  C.bind(["pat-sts", "pat-rows", "your-sts", "your-rows", "width", "length"], calc);
  C.wirePlan();
})();
