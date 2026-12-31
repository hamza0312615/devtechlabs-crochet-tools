"use strict";
/* Granny square blanket calculator — pure maths first (Node-testable),
   browser wiring after. All lengths in inches, weights in grams. */
var GrannyCalc = {
  /* Squares across/down: border comes off the target first, each join adds
     width between squares, count rounds to the NEAREST whole square (the
     finished size is then reported honestly, over or under target).
     Yarn: squares from the user's weighed square; border estimated from the
     square's own grams-per-square-inch (labelled estimate on-page);
     joining only if the user enters grams per seam. Exact vs buy separated. */
  calc: function (o) {
    var across = Math.max(1, Math.round((o.widthIn - 2 * o.borderIn + o.joinIn) / (o.squareIn + o.joinIn)));
    var down = Math.max(1, Math.round((o.lengthIn - 2 * o.borderIn + o.joinIn) / (o.squareIn + o.joinIn)));
    var bodyW = across * o.squareIn + (across - 1) * o.joinIn;
    var bodyL = down * o.squareIn + (down - 1) * o.joinIn;
    var finishedW = bodyW + 2 * o.borderIn;
    var finishedL = bodyL + 2 * o.borderIn;
    var squares = across * down;
    var seams = (across - 1) * down + (down - 1) * across;
    var seamLengthIn = (across - 1) * bodyL + (down - 1) * bodyW;
    var density = o.squareG > 0 && o.squareIn > 0 ? o.squareG / (o.squareIn * o.squareIn) : 0;
    var squaresG = squares * o.squareG;
    var borderG = Math.max(0, finishedW * finishedL - bodyW * bodyL) * density;
    var joiningG = seams * Math.max(0, o.joinG || 0);
    var exactG = squaresG + borderG + joiningG;
    var exactYd = o.skeinG > 0 ? exactG * o.skeinYd / o.skeinG : 0;
    var f = 1 + Math.max(0, o.extraPct) / 100;
    var needG = exactG * f, needYd = exactYd * f;
    var buy = o.skeinG > 0 && needG > 0 ? Math.max(1, Math.ceil(needG / o.skeinG - 1e-9)) : 0;
    /* Classic granny: round r has 4r clusters, so yarn per round is roughly
       proportional to r (corner chains ignored — labelled estimate). */
    var rounds = Math.max(1, Math.min(20, Math.round(o.rounds || 1)));
    var tri = rounds * (rounds + 1) / 2;
    var perRoundG = [];
    for (var r = 1; r <= rounds; r++) perRoundG.push(squaresG * r / tri);
    return {
      across: across, down: down, squares: squares,
      bodyW: bodyW, bodyL: bodyL, finishedW: finishedW, finishedL: finishedL,
      seams: seams, seamLengthIn: seamLengthIn,
      squaresG: squaresG, borderG: borderG, joiningG: joiningG,
      exactG: exactG, exactYd: exactYd, needG: needG, needYd: needYd,
      buy: buy, leftoverG: buy * o.skeinG - needG,
      perRoundG: perRoundG,
      squareForExactW: across > 0 ? (o.widthIn - 2 * o.borderIn - (across - 1) * o.joinIn) / across : 0,
      squareForExactL: down > 0 ? (o.lengthIn - 2 * o.borderIn - (down - 1) * o.joinIn) / down : 0
    };
  }
};
if (typeof module !== "undefined" && module.exports) { module.exports = GrannyCalc; }
if (typeof window !== "undefined") {
  (function () {
    var C = window.CrochetCalc;
    function layoutSvg(across, down) {
      var maxCells = 900, a = across, d = down, note = "";
      if (a * d > maxCells) {
        var scale = Math.sqrt(maxCells / (a * d));
        a = Math.max(1, Math.floor(a * scale)); d = Math.max(1, Math.floor(d * scale));
        note = "<p class=\"small\">Layout sketch scaled down to " + a + " × " + d +
          " for display; your blanket is " + across + " × " + down + ".</p>";
      }
      var cell = Math.max(6, Math.min(26, Math.floor(340 / Math.max(a, d))));
      var w = a * cell, h = d * cell, rects = "";
      var cols = ["#c04b6d", "#f2c6a0", "#8a2c4e", "#e8a2b8", "#fdf0f3"];
      for (var y = 0; y < d; y++) for (var x = 0; x < a; x++) {
        rects += "<rect x=\"" + (x * cell + 1) + "\" y=\"" + (y * cell + 1) +
          "\" width=\"" + (cell - 2) + "\" height=\"" + (cell - 2) + "\" rx=\"2\" fill=\"" +
          cols[(x + y) % cols.length] + "\" stroke=\"#6d213c\" stroke-width=\"0.6\"/>";
      }
      return "<svg role=\"img\" aria-label=\"Blanket layout " + across + " squares across by " + down +
        " down\" width=\"" + w + "\" height=\"" + h + "\" viewBox=\"0 0 " + w + " " + h +
        "\" style=\"max-width:100%;height:auto\">" + rects + "</svg>" + note;
    }
    function calc() {
      var o = {
        widthIn: C.num("g-width"), lengthIn: C.num("g-length"),
        squareIn: C.num("g-square"), joinIn: C.num("g-join"),
        borderIn: C.num("g-border"), squareG: C.num("g-square-g"),
        rounds: C.num("g-rounds"), joinG: C.num("g-join-g"),
        skeinYd: C.num("g-skein-yd"), skeinG: C.num("g-skein-g"),
        extraPct: C.num("g-extra")
      };
      if (!(o.widthIn > 0 && o.lengthIn > 0 && o.squareIn > 0)) {
        document.getElementById("r-head").textContent = "Enter blanket and square sizes";
        return;
      }
      var r = GrannyCalc.calc(o);
      document.getElementById("r-head").textContent =
        r.squares + " squares — " + r.across + " across × " + r.down + " down";
      document.getElementById("r-sub").textContent =
        "Finished size about " + C.fmt(r.finishedW, 1) + " × " + C.fmt(r.finishedL, 1) +
        " in (" + C.fmt(r.finishedW * 2.54, 0) + " × " + C.fmt(r.finishedL * 2.54, 0) +
        " cm) including joins and border, against your " + C.fmt(o.widthIn, 0) + " × " +
        C.fmt(o.lengthIn, 0) + " in target. To hit the target exactly at this layout, " +
        "block each square to " + C.fmt(r.squareForExactW, 2) + " in wide × " +
        C.fmt(r.squareForExactL, 2) + " in tall.";
      document.getElementById("r-squares").textContent = r.squares;
      document.getElementById("r-finished").textContent =
        C.fmt(r.finishedW, 1) + " × " + C.fmt(r.finishedL, 1) + " in";
      document.getElementById("r-buy").textContent = r.buy > 0
        ? r.buy + " skeins" : "Enter skein size";
      document.getElementById("r-layout").innerHTML = layoutSvg(r.across, r.down);
      var rows = r.perRoundG.map(function (g, i) {
        return "<tr><td class=\"num\">Round " + (i + 1) + "</td><td class=\"num\">" +
          C.fmt(g, 0) + " g</td><td class=\"num\">" +
          (o.skeinG > 0 ? C.fmt(g * o.skeinYd / o.skeinG, 0) + " yd" : "—") + "</td></tr>";
      }).join("");
      document.getElementById("r-rounds-table").innerHTML = o.squareG > 0
        ? "<div class=\"tablewrap\"><table><thead><tr><th class=\"num\">If each round is one colour</th>" +
          "<th class=\"num\">Yarn for all squares</th><th class=\"num\">Yards</th></tr></thead><tbody>" +
          rows + "</tbody></table></div><p class=\"small\">Estimate: classic granny round r has 4r " +
          "clusters, so outer rounds use proportionally more yarn. Corner chains ignored.</p>"
        : "<p class=\"small\">Weigh one finished square and enter its grams to split yarn by round/colour.</p>";
      document.getElementById("project-plan").textContent =
        "GRANNY SQUARE BLANKET PLAN — crochet.devtechlabs.xyz\n" +
        "Target " + C.fmt(o.widthIn, 0) + " × " + C.fmt(o.lengthIn, 0) + " in · square " +
        C.fmt(o.squareIn, 2) + " in blocked · join adds " + C.fmt(o.joinIn, 3) +
        " in · border " + C.fmt(o.borderIn, 1) + " in per side\n" +
        "Make " + r.squares + " squares (" + r.across + " across × " + r.down +
        " down), " + Math.round(o.rounds) + " rounds each. Finished about " +
        C.fmt(r.finishedW, 1) + " × " + C.fmt(r.finishedL, 1) + " in.\n" +
        "Seams: " + r.seams + " (" + C.fmt(r.seamLengthIn / 36, 1) + " yd of joining line).\n" +
        (o.squareG > 0
          ? "Yarn exact: " + C.fmt(r.exactG, 0) + " g / " + C.fmt(r.exactYd, 0) + " yd" +
            " (squares " + C.fmt(r.squaresG, 0) + " g, border est. " + C.fmt(r.borderG, 0) +
            " g, joining " + C.fmt(r.joiningG, 0) + " g). With " + C.fmt(o.extraPct, 0) +
            "% extra: " + C.fmt(r.needG, 0) + " g — buy " + r.buy + " skeins of " +
            C.fmt(o.skeinG, 0) + " g in one dye lot, about " + C.fmt(r.leftoverG, 0) + " g left.\n"
          : "Weigh one square to get yarn grams and skeins to buy.\n") +
        "Block squares to size before joining; measure the first joined row before making all squares.";
    }
    C.savedProject("crochet-granny-project");
    C.bind(["g-width", "g-length", "g-square", "g-join", "g-border", "g-square-g",
      "g-rounds", "g-join-g", "g-skein-yd", "g-skein-g", "g-extra"], calc);
    C.wirePlan();
  })();
}
