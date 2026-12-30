/* node materials/dfc_canon.js > canon-node.json : the page engine's numbers, for the comparer. */
const e = require("../assets/dfc-live.js"), t = require("../assets/dfc-talks.js");
console.log(JSON.stringify(e.canon(t)));
