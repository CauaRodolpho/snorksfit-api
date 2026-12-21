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
test("sem animações", async () => {
  const { items } = (await api.inject(base)).json();
  assert.ok(items.length > 0 && items.every((e) => e.animation === null));
});
test("ilustração do agachamento com barra", async () => {
  const entry = (await api.inject(base + "/agachamento-com-barra")).json();
  const image = await api.inject(entry.image.url);
  assert.equal(image.statusCode, 200);
  assert.equal(image.headers["content-type"], "image/webp");
  assert.equal(image.rawPayload.toString("ascii", 8, 12), "WEBP");
});
test("agachamento livre continua sem imagem", async () => {
  assert.equal(
    (await api.inject(base + "/agachamento-livre")).json().image,
    null,
  );
  assert.equal(
    (await api.inject(base + "/agachamento-livre/image")).statusCode,
    404,
  );
});
