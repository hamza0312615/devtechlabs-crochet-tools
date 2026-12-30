"use strict";
(function () {
  var C = window.CrochetCalc;
  var prevUnit = null, prevSkeinUnit = null;
  function unit() { return C.radio("units") || "in"; }
  function method() { return C.radio("method") || "swatch"; }
  function skeinUnit() { return document.getElementById("skein-unit").value; }
  function toIn(v) { return unit() === "cm" ? v / 2.54 : v; }
  function calc() {
    var u = unit();
    if (prevUnit && prevUnit !== u) {
      ["proj-width", "proj-length", "swatch-width", "swatch-height"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "cm" ? v * 2.54 : v / 2.54) * 10) / 10;
      });
    }
    prevUnit = u;
    var su = skeinUnit();
    if (prevSkeinUnit && prevSkeinUnit !== su) {
      var sel = document.getElementById("skein-length");
      var sv = parseFloat(sel.value);
      if (isFinite(sv)) sel.value = Math.round(su === "m" ? sv * 0.9144 : sv / 0.9144);
    }
    prevSkeinUnit = su;
    document.querySelectorAll("[data-unit]").forEach(function (s) { s.textContent = u === "cm" ? "cm" : "inches"; });
    var m = method();
    document.getElementById("swatch-fields").hidden = m !== "swatch";
    document.getElementById("estimate-fields").hidden = m !== "estimate";

    var projArea = toIn(C.num("proj-width")) * toIn(C.num("proj-length"));
    var skeinYd = su === "m" ? C.num("skein-length") / 0.9144 : C.num("skein-length");
    var skeinG = C.num("skein-grams");
    var extraPct = Math.max(0, C.num("extra-pct"));
    if (!(projArea > 0 && skeinYd > 0 && skeinG > 0)) return;
    var r, basis;
    if (m === "swatch") {
      var swArea = toIn(C.num("swatch-width")) * toIn(C.num("swatch-height"));
      var swG = C.num("swatch-grams");
      if (!(swArea > 0 && swG > 0)) return;
      r = C.yarnSwatch({ projArea: projArea, swatchArea: swArea, swatchG: swG, skeinYd: skeinYd, skeinG: skeinG, extraPct: extraPct });
      basis = "your weighed swatch (project is " + C.fmt(projArea / swArea, 1) + "× the swatch area)";
    } else {
      var rate = C.num("yd-per-sqin");
      if (!(rate > 0)) return;
      r = C.yarnEstimate({ projArea: projArea, ydPerSqIn: rate, skeinYd: skeinYd, skeinG: skeinG, extraPct: extraPct });
      basis = "a rough yards-per-square-inch estimate — a weighed swatch would be far more trustworthy";
    }
    var len = function (yd) { return C.fmt(yd, 0) + " yd (" + C.fmt(yd * 0.9144, 0) + " m)"; };
    document.getElementById("r-buy").textContent = "Buy " + r.buy + (r.buy === 1 ? " skein" : " skeins") + " — all one dye lot";
    document.getElementById("r-sub").textContent =
      "Exact need is " + len(r.exactYd) + " / " + C.fmt(r.exactG, 0) + " g with no allowance, based on " + basis +
      ". With " + C.fmt(extraPct, 0) + "% extra for tails, joins, swatching and a border that is " + len(r.needYd) + " / " + C.fmt(r.needG, 0) +
      " g, which rounds up to " + r.buy + " whole skeins. Leftover beyond the allowance: about " + len(r.leftoverYd) + " / " + C.fmt(r.leftoverG, 0) + " g.";
    document.getElementById("r-exact").textContent = len(r.exactYd);
    document.getElementById("r-exact-g").textContent = C.fmt(r.exactG, 0) + " g";
    document.getElementById("r-need").textContent = len(r.needYd) + " · " + C.fmt(r.needG, 0) + " g";
    document.getElementById("r-leftover").textContent = len(r.leftoverYd) + " · " + C.fmt(r.leftoverG, 0) + " g";

    document.getElementById("project-plan").textContent =
      "YARN PLAN — crochet.devtechlabs.xyz\n" +
      "Project: " + C.fmt(C.num("proj-width"), 1) + " × " + C.fmt(C.num("proj-length"), 1) + " " + (u === "cm" ? "cm" : "in") +
      (m === "swatch" ? "\nSwatch: " + C.fmt(C.num("swatch-width"), 1) + " × " + C.fmt(C.num("swatch-height"), 1) + " " + (u === "cm" ? "cm" : "in") + " weighing " + C.fmt(C.num("swatch-grams"), 1) + " g"
                      : "\nEstimate rate: " + C.fmt(C.num("yd-per-sqin"), 2) + " yd per sq in (rough — swatch to confirm)") +
      "\nSkein label: " + C.fmt(C.num("skein-length"), 0) + " " + su + " / " + C.fmt(skeinG, 0) + " g per skein\n" +
      "Exact need: " + len(r.exactYd) + " / " + C.fmt(r.exactG, 0) + " g\n" +
      "With " + C.fmt(extraPct, 0) + "% extra: " + len(r.needYd) + " / " + C.fmt(r.needG, 0) + " g\n" +
      "BUY: " + r.buy + " skeins, ALL THE SAME DYE LOT (check the lot number on every label)\n" +
      "Expected leftover: about " + len(r.leftoverYd) + " / " + C.fmt(r.leftoverG, 0) + " g\n" +
      "If the shop is short, do not split dye lots mid-blanket — order the full amount or change yarn.";
  }
  C.savedProject("crochet-yarn-project");
  C.bind(["proj-width", "proj-length", "swatch-width", "swatch-height", "swatch-grams", "yd-per-sqin", "skein-length", "skein-unit", "skein-grams", "extra-pct"], calc);
  C.wirePlan();
})();
