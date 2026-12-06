import assert from "node:assert/strict";
import test from "node:test";
import {
  isNonNegativeInt32,
  isRequestBody,
  isUuid,
} from "../src/utils/request.validation.js";

test("UUID validation accepts canonical UUIDs and rejects malformed IDs", () => {
  assert.equal(isUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isUuid("not-a-uuid"), false);
  assert.equal(isUuid(undefined), false);
});

test("UUID validation accepts uppercase and rejects invalid version or variant bits", () => {
  assert.equal(isUuid("550E8400-E29B-41D4-A716-446655440000"), true);
  assert.equal(isUuid("550e8400-e29b-01d4-a716-446655440000"), false);
  assert.equal(isUuid("550e8400-e29b-41d4-7466-446655440000"), false);
});

test("request body validation accepts plain object payloads only", () => {
  assert.equal(isRequestBody({ name: "board" }), true);
  assert.equal(isRequestBody(null), false);
  assert.equal(isRequestBody(["board"]), false);
  assert.equal(isRequestBody("board"), false);
  assert.equal(isRequestBody(new Date()), false);
  assert.equal(isRequestBody(Object.create(null)), true);
});

test("position validation accepts only non-negative 32-bit integers", () => {
  assert.equal(isNonNegativeInt32(0), true);
  assert.equal(isNonNegativeInt32(2_147_483_647), true);
  assert.equal(isNonNegativeInt32(-1), false);
  assert.equal(isNonNegativeInt32(1.5), false);
  assert.equal(isNonNegativeInt32(2_147_483_648), false);
});
