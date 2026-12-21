import { test, after } from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../dist/app.js";
const api = await buildApp();
after(() => api.close());
const base = "/api/v1/exercises";
for (const [path, status] of [
  ["/health", 200],
  ["/docs/json", 200],
  [base + "/triceps-corda", 200],
  [base + "/unknown", 404],
  [base + "?category=no", 400],
])
  test(path, async () =>
    assert.equal((await api.inject(path)).statusCode, status),
  );
test("filtros combinados e busca sem acentos", async () =>
  assert.deepEqual(
    (
      await api.inject(
        base + "?q=flexao&category=home&muscle=triceps&equipment=bodyweight",
      )
    )
      .json()
      .items.map((x) => x.id),
    ["flexao"],
  ));
test("sem mídia", async () => {
  const { items } = (await api.inject(base)).json();
  assert.ok(items.length > 0 && items.every((e) => e.animation === null));
});
