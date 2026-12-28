const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const inserted = [];
const group = {
  className: "",
  hidden: false,
  innerHTML: "",
  querySelectorAll: selector => {
    assert.equal(selector, "[data-i18n]");
    return [];
  },
  querySelector: selector => {
    assert.equal(selector, "[data-saspay-test]");
    return { hidden: false };
  },
};
const submit = { before: node => inserted.push(node) };
const form = {
  querySelector(selector) {
    if (selector === ".submit-rail") return null;
    if (selector === ".deposit-submit") return submit;
    return null;
  },
};
const window = { depositI18n: { set() {}, t: key => key } };
const document = { createElement: tag => {
  assert.equal(tag, "fieldset");
  return group;
}};
const source = fs.readFileSync(path.join(__dirname, "../pages/saspay.js"), "utf8");

vm.runInNewContext(source, { window, document });

const fields = window.sasPay.fields(form, "production");
assert.equal(inserted.length, 1);
assert.equal(inserted[0], group);
assert.equal(group.className, "saspay-customer-fields");
assert.equal(group.hidden, true);
assert.equal(typeof fields.select, "function");
assert.equal(typeof fields.read, "function");

assert.throws(
  () => window.sasPay.fields({ querySelector: () => null }, "production"),
  /SasPay fields cannot be attached to this payment form/,
);

console.log("PASS: SasPay fields attach before the Wave submit button when .submit-rail is absent.");
