"use strict";
(function () {
  var C = window.CrochetCalc;
  var STITCHES = {
    sc: { name: "single crochet", abbr: "sc", inc: 6 },
    hdc: { name: "half double crochet", abbr: "hdc", inc: 8 },
    dc: { name: "double crochet", abbr: "dc", inc: 12 },
    tr: { name: "treble crochet", abbr: "tr", inc: 16 }
  };
  function instruction(r, s, stagger) {
    if (r === 1) return s.inc + " " + s.abbr + " in a magic ring";
    var plain = r - 2;
    if (plain === 0) return "inc in each stitch around";
    if (stagger && plain >= 2) {
      var first = Math.ceil(plain / 2), last = plain - first;
      return s.abbr + " in next " + first + ", inc, (" + s.abbr + " in next " + plain +
        ", inc) × " + (s.inc - 1) + (last > 0 ? ", " + s.abbr + " in last " + last : "");
    }
    return "(" + s.abbr + " in next " + plain + ", inc) × " + s.inc;
  }
  function calc() {
    var mode = C.radio("mode") || "rounds";
    document.getElementById("rounds-wrap").hidden = mode !== "rounds";
    document.getElementById("diameter-wrap").hidden = mode !== "diameter";
    var s = STITCHES[document.getElementById("stitch").value] || STITCHES.sc;
    var rowGauge = C.num("row-gauge");
    var rounds;
    if (mode === "diameter") {
      var d = C.num("diameter");
      rounds = rowGauge > 0 && d > 0 ? Math.round((d / 2) * (rowGauge / 4)) : 0;
    } else {
      rounds = Math.round(C.num("rounds"));
    }
    rounds = Math.max(1, Math.min(60, rounds || 1));
    var finalSts = s.inc * rounds;
    var estD = rowGauge > 0 ? rounds * 2 / (rowGauge / 4) : 0;
    document.getElementById("r-head").textContent =
      rounds + (rounds === 1 ? " round" : " rounds") + ", " + finalSts + " stitches in the last round";
    document.getElementById("r-sub").textContent =
      "Flat " + s.name + " circle: start with " + s.inc + " in a magic ring and add " + s.inc +
      " every round. Work in a spiral with a marker in the first stitch, and check the count at the end of each round.";
    document.getElementById("r-rounds").textContent = rounds;
    document.getElementById("r-sts").textContent = finalSts + " sts";
    document.getElementById("r-size").textContent = estD > 0
      ? C.fmt(estD, 1) + " in (" + C.fmt(estD * 2.54, 0) + " cm)"
      : "Enter row gauge";
    var stagger = document.getElementById("stagger").value === "stagger";
    var lines = [], rowsHtml = "";
    for (var r = 1; r <= rounds; r++) {
      var text = instruction(r, s, stagger);
      var count = s.inc * r;
      lines.push("Round " + r + ": " + text + " (" + count + " sts)");
      rowsHtml += "<tr><td class=\"num\">" + r + "</td><td>" + text +
        "</td><td class=\"num\">" + count + "</td></tr>";
    }
    document.getElementById("round-list").innerHTML =
      "<div class=\"tablewrap\"><table><thead><tr><th class=\"num\">Round</th><th>Instruction</th>" +
      "<th class=\"num\">Stitches</th></tr></thead><tbody>" + rowsHtml + "</tbody></table></div>";
    document.getElementById("project-plan").textContent =
      "FLAT CIRCLE PLAN — crochet.devtechlabs.xyz\n" +
      "Stitch: " + s.name + " (+" + s.inc + " per round), increases " +
      (stagger ? "staggered" : "lined up") + "\n" +
      "Rounds: " + rounds + " · Final round: " + finalSts + " sts" +
      (estD > 0 ? " · Estimated diameter " + C.fmt(estD, 1) + " in (" + C.fmt(estD * 2.54, 0) +
        " cm) at " + C.fmt(rowGauge, 1) + " rows per 4 in" : "") + "\n" +
      lines.join("\n") + "\n" +
      "Ruffling? One increase fewer per round. Curling into a bowl? One more. Measure the real circle every few rounds.";
  }
  C.savedProject("crochet-circle-project");
  C.bind(["stitch", "rounds", "diameter", "row-gauge", "stagger"], calc);
  C.wirePlan();
})();
