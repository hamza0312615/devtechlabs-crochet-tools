"use strict";
/* Crochet hat size calculator — pure maths first (Node-testable), browser
   wiring after. All lengths in inches, weights in grams.
   Ease comes from the user's own stretch test, not a fixed 1-or-2-inch rule:
   worn stretch = 40% of the swatch's measured stretch capacity, capped at
   12%. A stretchy swatch (25% capacity) is worn at 10% stretch; a firm
   cotton swatch (8% capacity) at about 3%, because it has little to give. */
var HatCalc = {
  calc: function (o) {
    var stretchCap = o.relaxedIn > 0 ? Math.max(0, o.stretchedIn / o.relaxedIn - 1) : 0;
    var worn = Math.min(0.40 * stretchCap, 0.12);
    var targetCirc = o.headIn / (1 + worn);
    var stsPerIn = o.stsPer4 / 4, rowsPerIn = o.rowsPer4 / 4;
    var inc = o.incPerRound;
    var rawSts = targetCirc * stsPerIn;
    var sts = Math.max(inc, Math.round(rawSts / inc) * inc);
    var actualCirc = sts / stsPerIn;
    var actualWorn = o.headIn / actualCirc - 1;
    var crownDia = actualCirc / Math.PI;
    var crownRounds = sts / inc;
    /* Flat-circle check: a flat circle needs 2*pi*stsPerIn/rowsPerIn new
       stitches per round. Compare with the stitch's standard increase. */
    var idealInc = 2 * Math.PI * stsPerIn / rowsPerIn;
    var heightCrochet = o.heightIn + o.extraHeightIn;
    var totalRounds = Math.max(1, Math.round(heightCrochet * rowsPerIn));
    var evenRounds = totalRounds - crownRounds;
    /* Fabric area: crown disc + side. Height is measured centre-of-crown
       to brim along the surface, so area = circ x (height - radius/2). */
    var area = actualCirc * Math.max(0, heightCrochet - crownDia / 4);
    var density = (o.relaxedIn > 0 && o.swatchHIn > 0 && o.swatchG > 0)
      ? o.swatchG / (o.relaxedIn * o.swatchHIn) : 0;
    var exactG = area * density;
    var exactYd = o.skeinG > 0 ? exactG * o.skeinYd / o.skeinG : 0;
    var f = 1 + Math.max(0, o.extraPct) / 100;
    var needG = exactG * f, needYd = exactYd * f;
    var buy = o.skeinG > 0 && needG > 0 ? Math.max(1, Math.ceil(needG / o.skeinG - 1e-9)) : 0;
    return {
      stretchCap: stretchCap, worn: worn, targetCirc: targetCirc,
      rawSts: rawSts, sts: sts, actualCirc: actualCirc, actualWorn: actualWorn,
      easeIn: o.headIn - actualCirc, crownDia: crownDia, crownRounds: crownRounds,
      idealInc: idealInc, heightCrochet: heightCrochet,
      totalRounds: totalRounds, evenRounds: evenRounds,
      area: area, exactG: exactG, exactYd: exactYd, needG: needG, needYd: needYd,
      buy: buy, leftoverG: buy * o.skeinG - needG
    };
  }
};
if (typeof module !== "undefined" && module.exports) { module.exports = HatCalc; }
if (typeof window !== "undefined") {
  (function () {
    var C = window.CrochetCalc;
    function calc() {
      var stitch = document.getElementById("h-stitch").value;
      var inc = stitch === "sc" ? 6 : stitch === "hdc" ? 8 : 12;
      var style = document.getElementById("h-style").value;
      var extraH = style === "folded" ? 2.5 : style === "slouch" ? 2 : 0;
      var o = {
        headIn: C.num("h-head"), relaxedIn: C.num("h-relaxed"),
        stretchedIn: C.num("h-stretched"), stsPer4: C.num("h-sts"),
        rowsPer4: C.num("h-rows"), incPerRound: inc,
        heightIn: C.num("h-height"), extraHeightIn: extraH,
        swatchHIn: C.num("h-swatch-h"), swatchG: C.num("h-swatch-g"),
        skeinYd: C.num("h-skein-yd"), skeinG: C.num("h-skein-g"),
        extraPct: C.num("h-extra")
      };
      if (!(o.headIn > 0 && o.relaxedIn > 0 && o.stsPer4 > 0 && o.rowsPer4 > 0 && o.heightIn > 0)) {
        document.getElementById("r-head").textContent = "Enter head size and gauge";
        return;
      }
      var r = HatCalc.calc(o);
      document.getElementById("r-head").textContent =
        r.sts + " stitches around — crown " + C.fmt(r.crownDia, 2) + " in across";
      document.getElementById("r-sub").textContent =
        "Your swatch stretches " + C.fmt(r.stretchCap * 100, 0) + "%, so this hat is worn at about " +
        C.fmt(r.actualWorn * 100, 1) + "% stretch: finished circumference " + C.fmt(r.actualCirc, 1) +
        " in (" + C.fmt(r.actualCirc * 2.54, 0) + " cm) for a " + C.fmt(o.headIn, 1) + " in head — " +
        C.fmt(r.easeIn, 1) + " in of negative ease from your fabric, not a chart. Crown: " +
        r.crownRounds + " increase rounds to " + C.fmt(r.crownDia, 2) + " in (" +
        C.fmt(r.crownDia * 2.54, 1) + " cm) across, then " +
        (r.evenRounds > 0 ? r.evenRounds + " even rounds" : "no even rounds — see warning") +
        " to " + C.fmt(r.heightCrochet, 1) + " in crocheted height. Bottom-up instead? Chain " +
        r.sts + ", join without twisting, and work " + r.sts + " stitches in the first round.";
      document.getElementById("r-sts").textContent = r.sts;
      document.getElementById("r-crown").textContent = C.fmt(r.crownDia, 2) + " in";
      document.getElementById("r-buy").textContent = r.buy > 0 ? r.buy + (r.buy === 1 ? " skein" : " skeins") : "Weigh swatch";
      var warns = [];
      if (r.stretchCap < 0.05) warns.push("Your fabric barely stretches (under 5%). The hat will rely on exact sizing and may creep up; a ribbed brim or a strand of elastic thread in the last rounds helps it grip.");
      if (r.stretchCap > 0.40) warns.push("Very stretchy fabric (over 40%). Worn stretch is capped at 12% here so the hat does not grow baggy with wear; expect it to relax further after the first wears.");
      var incDiff = Math.abs(r.idealInc - inc) / inc;
      if (incDiff > 0.15) warns.push("Flat-circle check: your gauge wants about " + C.fmt(r.idealInc, 1) +
        " increases per round to lie flat, but standard " + stitch + " uses " + inc + ". Your crown may " +
        (r.idealInc > inc ? "cup (too few increases)" : "ruffle (too many increases)") +
        " — trust the measured crown diameter (" + C.fmt(r.crownDia, 2) + " in) over the round count, and add or skip an increase round if the circle disagrees.");
      if (r.evenRounds < 0) warns.push("That height is shorter than the crown rounds alone at your row gauge. Increase the height, or the hat will be a skullcap that rides up.");
      document.getElementById("r-warn").innerHTML = warns.length
        ? "<div class=\"tip\"><p><strong>Check:</strong> " + warns.join(" ") + "</p></div>" : "";
      var rows = "";
      for (var rd = 1; rd <= r.crownRounds; rd++) {
        var pat = rd === 1 ? inc + " " + stitch + " in a magic ring"
          : rd === 2 ? "2 " + stitch + " in each stitch"
          : "* " + (rd - 2) + " " + stitch + ", 2 " + stitch + " in next * repeat " + inc + " times";
        rows += "<tr><td class=\"num\">" + rd + "</td><td>" + pat + "</td><td class=\"num\">" + (rd * inc) + "</td></tr>";
      }
      document.getElementById("r-rounds").innerHTML =
        "<div class=\"tablewrap\"><table><thead><tr><th class=\"num\">Crown round</th><th>Work</th>" +
        "<th class=\"num\">Stitches</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
        "<p class=\"small\">Then work even at " + r.sts + " stitches for " + Math.max(0, r.evenRounds) +
        " rounds. Stagger the increases (start each round at a different point) so the crown stays round, not hexagonal.</p>";
      document.getElementById("project-plan").textContent =
        "CROCHET HAT PLAN — crochet.devtechlabs.xyz\n" +
        "Head " + C.fmt(o.headIn, 1) + " in · swatch stretch " + C.fmt(r.stretchCap * 100, 0) +
        "% · gauge " + C.fmt(o.stsPer4, 1) + " sts x " + C.fmt(o.rowsPer4, 1) + " rows per 4 in · " + stitch + "\n" +
        "Finished hat " + C.fmt(r.actualCirc, 1) + " in around (" + C.fmt(r.easeIn, 1) +
        " in negative ease), " + r.sts + " stitches. Crown diameter " + C.fmt(r.crownDia, 2) +
        " in after " + r.crownRounds + " increase rounds, then " + Math.max(0, r.evenRounds) +
        " even rounds to " + C.fmt(r.heightCrochet, 1) + " in crocheted height.\n" +
        (r.exactG > 0
          ? "Yarn exact: " + C.fmt(r.exactG, 0) + " g / " + C.fmt(r.exactYd, 0) + " yd. With " +
            C.fmt(o.extraPct, 0) + "% extra: " + C.fmt(r.needG, 0) + " g — buy " + r.buy +
            " skein(s) of " + C.fmt(o.skeinG, 0) + " g in one dye lot, about " +
            C.fmt(r.leftoverG, 0) + " g left.\n"
          : "Weigh your swatch to get yarn grams and skeins to buy.\n") +
        "Try the crown on (or measure it) before the even rounds; the tape beats the round count.";
    }
    C.savedProject("crochet-hat-project");
    C.bind(["h-head", "h-relaxed", "h-stretched", "h-sts", "h-rows", "h-stitch",
      "h-height", "h-style", "h-swatch-h", "h-swatch-g", "h-skein-yd",
      "h-skein-g", "h-extra"], calc);
    C.wirePlan();
  })();
}
