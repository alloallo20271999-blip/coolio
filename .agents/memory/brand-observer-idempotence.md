---
name: Brand adaptation observer
description: Attribute rewrites must be idempotent when dynamic UI is inserted.
---

Keep every attribute write inside the brand adaptation MutationObserver conditional on the value actually changing.

**Why:** inserting a logo into a fetched notification triggered an endless cycle of identical alt-attribute writes, freezing the signed-in page while the HTTP requests still succeeded.

**How to apply:** when introducing dynamically inserted branded elements, verify the opened page in a browser. A successful API response cannot detect a renderer blocked by an observer loop.
