// Run the bundled game in a deterministic, browser-free simulation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '../play/Daric-Palace-Play.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const nodes = new Map();
const document = {
  querySelector(selector) {
    if (!nodes.has(selector)) {
      nodes.set(selector, {
        addEventListener() {},
        showModal() { this.open = true; },
        close() { this.open = false; },
        classList: { add() {}, remove() {} },
      });
    }
    return nodes.get(selector);
  },
  addEventListener() {},
};
const store = new Map();
const localStorage = {
  getItem(key) { return store.get(key) || null; },
  setItem(key, value) { store.set(key, value); },
};
let seed = 20261212;
const math = Object.create(Math);
math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const context = vm.createContext({
  document, localStorage, Math: math, assert, console, setTimeout: callback => callback(),
  fixtures: require('./vectors.json'),
});
vm.runInContext(script, context, {filename: 'Daric-Palace-Play.html'});
vm.runInContext(fs.readFileSync(path.join(__dirname,'local-cases.js'),'utf8'), context);
