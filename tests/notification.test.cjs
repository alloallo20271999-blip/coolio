const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

test("home notification reopens after dismissal on every pageshow, including history", async () => {
  const events = {};
  let fetches = 0;
  let openings = 0;
  const closeClicks = [];
  let dialog;
  const makeCloseButton = () => ({
    style: {},
    setAttribute() {},
    focus() {},
    addEventListener(_, fn) { closeClicks.push(fn); },
  });
  const closeButtons = [makeCloseButton(), makeCloseButton()];
  const card = {
    style: {},
    querySelectorAll(selector) {
      assert.equal(selector, "[data-notification-close]");
      return closeButtons;
    },
    querySelector(selector) {
      assert.equal(selector, ".notice-top-close");
      return closeButtons[0];
    },
  };
  const document = {
    body: { append() {} },
    head: { append() {} },
    querySelector(selector) {
      assert.equal(selector, "[data-notification-open]");
      return { addEventListener() {} };
    },
    createElement(tag) {
      if (tag === "dialog") {
        dialog = {
          open: false, style: {}, append() {}, setAttribute() {},
          showModal() { this.open = true; openings++; },
          close() { this.open = false; },
        };
        return dialog;
      }
      return {};
    },
  };
  const context = {
    document,
    window: { addEventListener(name, fn) { events[name] = fn; } },
    DOMParser: class { parseFromString() { return { querySelector() { return card; } }; } },
    async fetch(url) {
      assert.equal(url, "/notifications");
      fetches++;
      return { ok: true, redirected: false, async text() { return "<section></section>"; } };
    },
  };
  vm.runInNewContext(fs.readFileSync("pages/notification.js", "utf8"), context);
  await events.pageshow({ persisted: false });
  assert.equal(openings, 1);
  assert.equal(dialog.open, true);
  assert.equal(closeClicks.length, 2, "both close controls must be wired");
  await events.pageshow({ persisted: false });
  assert.equal(openings, 1, "must not create duplicate open dialogs");
  closeClicks[0]();
  assert.equal(dialog.open, false);
  await events.pageshow({ persisted: true });
  assert.equal(openings, 2, "browser history return must reopen the notification");
  closeClicks[1]();
  assert.equal(dialog.open, false, "the other close control must also dismiss");
  await events.pageshow({ persisted: false });
  assert.equal(openings, 3);
  assert.equal(fetches, 1);
});
