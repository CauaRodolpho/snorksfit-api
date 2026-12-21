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
test("animação cadastrada e demais exercícios sem mídia inventada", async () => {
  const { items } = (await api.inject(base)).json();
  assert.equal(items.filter(e => e.animation !== null).length, 1);
  assert.equal(items.find(e => e.animation)?.id, 'elevacao-de-pernas-no-banco');
});

test("vídeo MP4, range e animação ausente", async () => {
  const entry = (await api.inject(base + '/elevacao-de-pernas-no-banco')).json();
  assert.equal(entry.animation.width, 1280);
  const video = await api.inject(entry.animation.url);
  assert.equal(video.statusCode, 200);
  assert.equal(video.headers['content-type'], 'video/mp4');
  assert.equal(video.rawPayload.toString('ascii', 4, 8), 'ftyp');
  const part = await api.inject({url: entry.animation.url, headers: {range:'bytes=0-31'}});
  assert.equal(part.statusCode, 206);
  assert.deepEqual(part.rawPayload, video.rawPayload.subarray(0,32));
  const suffix = await api.inject({url: entry.animation.url, headers: {range:'bytes=-32'}});
  assert.deepEqual(suffix.rawPayload, video.rawPayload.subarray(-32));
  for (const range of ['bytes=999999999-', 'bytes=20-10', 'bytes=-0', 'bytes=0-2,5-7'])
    assert.equal((await api.inject({url:entry.animation.url,headers:{range}})).statusCode,416);
  assert.equal((await api.inject(base + '/flexao/animation')).statusCode,404);
  assert.equal((await api.inject(base + '/unknown/animation')).statusCode,404);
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
