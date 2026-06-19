const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createElement() {
  return {
    textContent: "",
    dataset: {},
    classList: { add() {}, remove() {} },
    addEventListener() {},
    closest() { return null; },
  };
}

const expressionElement = createElement();
const resultElement = createElement();
const keypad = createElement();

const context = vm.createContext({
  console,
  CSS: { escape: (value) => value },
  document: {
    querySelector(selector) {
      if (selector === "#expression") return expressionElement;
      if (selector === "#result") return resultElement;
      if (selector === ".keypad") return keypad;
      return createElement();
    },
    addEventListener() {},
  },
  window: { setTimeout() {} },
});

const scriptPath = path.join(__dirname, "..", "outputs", "calculator", "script.js");
vm.runInContext(fs.readFileSync(scriptPath, "utf8"), context);

const testCases = [
  ["2+3*4", 14],
  ["18/3-2", 4],
  ["5*-2+3", -7],
  ["0.1+0.2", 0.30000000000000004],
  ["42", 42],
];

for (const [input, expected] of testCases) {
  const actual = vm.runInContext(`calculate("${input}")`, context);
  if (actual !== expected) {
    throw new Error(`${input}: expected ${expected}, received ${actual}`);
  }
}

vm.runInContext('expression = "50"; convertToPercent()', context);
if (vm.runInContext("expression", context) !== "0.5") {
  throw new Error("Percent conversion failed");
}

vm.runInContext('expression = "8/0"; showResult()', context);
if (resultElement.textContent !== "Cannot divide by zero") {
  throw new Error("Division-by-zero feedback failed");
}

console.log("Calculator behavior tests passed.");
