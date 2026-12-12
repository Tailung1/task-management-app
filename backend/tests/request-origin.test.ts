import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedRequestOrigin } from "../src/utils/request-origin.js";

const origins = ["https://app.example.com"];

test("allows safe methods without an Origin header", () => {
  assert.equal(isAllowedRequestOrigin("GET", undefined, origins), true);
  assert.equal(isAllowedRequestOrigin("OPTIONS", undefined, origins), true);
});

test("allows state-changing methods only from configured origins", () => {
  assert.equal(isAllowedRequestOrigin("POST", origins[0], origins), true);
  assert.equal(isAllowedRequestOrigin("POST", undefined, origins), false);
  assert.equal(isAllowedRequestOrigin("DELETE", "https://attacker.example", origins), false);
});
