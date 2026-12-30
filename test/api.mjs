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
  assert.deepEqual(
    items
      .filter((e) => e.animation !== null)
      .map((e) => e.id)
      .sort(),
    [
      "afundo-com-barra",
      "crossover-na-polia",
      "desenvolvimento-com-halteres",
      "elevacao-de-pernas-no-banco",
      "elevacao-frontal-com-halteres",
      "elevacao-lateral-com-halteres",
      "face-pull",
      "puxada-alta-com-triangulo",
      "remada-cavalinho",
      "rosca-concentrada",
      "rosca-direta-com-halteres",
      "rosca-martelo",
      "supino-com-halteres",
      "supino-inclinado-com-halteres",
      "triceps-corda",
      "triceps-frances-sentado",
      "triceps-na-polia-com-barra-reta",
    ],
  );
});

test("vídeo MP4, range e animação ausente", async () => {
  const entry = (
    await api.inject(base + "/elevacao-de-pernas-no-banco")
  ).json();
  assert.equal(entry.animation.width, 1280);
  const video = await api.inject(entry.animation.url);
  assert.equal(video.statusCode, 200);
  assert.equal(video.headers["content-type"], "video/mp4");
  assert.equal(video.rawPayload.toString("ascii", 4, 8), "ftyp");
  const part = await api.inject({
    url: entry.animation.url,
    headers: { range: "bytes=0-31" },
  });
  assert.equal(part.statusCode, 206);
  assert.deepEqual(part.rawPayload, video.rawPayload.subarray(0, 32));
  const suffix = await api.inject({
    url: entry.animation.url,
    headers: { range: "bytes=-32" },
  });
  assert.deepEqual(suffix.rawPayload, video.rawPayload.subarray(-32));
  for (const range of [
    "bytes=999999999-",
    "bytes=20-10",
    "bytes=-0",
    "bytes=0-2,5-7",
  ])
    assert.equal(
      (await api.inject({ url: entry.animation.url, headers: { range } }))
        .statusCode,
      416,
    );
  assert.equal((await api.inject(base + "/flexao/animation")).statusCode, 404);
  assert.equal((await api.inject(base + "/unknown/animation")).statusCode, 404);
});
test("ilustração do agachamento com barra", async () => {
  const entry = (await api.inject(base + "/agachamento-com-barra")).json();
  const image = await api.inject(entry.image.url);
  assert.equal(image.statusCode, 200);
  assert.equal(image.headers["content-type"], "image/webp");
  assert.equal(image.rawPayload.toString("ascii", 8, 12), "WEBP");
});
test("agachamento livre com galeria e sem vídeo", async () => {
  const e = (await api.inject(base + "/agachamento-livre")).json();
  assert.deepEqual(e.image, e.images[0]);
  assert.equal(e.animation, null);
  assert.equal(e.category, "home");
  for (const image of e.images) {
    assert.equal(image.width, 1254);
    assert.equal(image.height, 1254);
  }
});

test("puxada: galeria PNG, filtros, vídeo e índice inválido", async () => {
  const entry = (await api.inject(base + "/puxada-alta-com-triangulo")).json();
  assert.equal(entry.images.length, 3);
  for (const image of entry.images) {
    const r = await api.inject(image.url);
    assert.equal(r.statusCode, 200);
    assert.equal(r.headers["content-type"], "image/png");
    assert.equal(r.rawPayload.subarray(1, 4).toString(), "PNG");
    assert.equal(r.rawPayload.readUInt32BE(16), image.width);
    assert.equal(r.rawPayload.readUInt32BE(20), image.height);
  }
  const principal = await api.inject(base + "/puxada-alta-com-triangulo/image");
  assert.deepEqual(
    principal.rawPayload,
    (await api.inject(entry.images[0].url)).rawPayload,
  );
  const video = await api.inject(entry.animation.url);
  assert.equal(video.statusCode, 200);
  assert.equal(video.headers["content-type"], "video/mp4");
  assert.equal(video.rawPayload.toString("ascii", 4, 8), "ftyp");
  const part = await api.inject({
    url: entry.animation.url,
    headers: { range: "bytes=0-31" },
  });
  assert.equal(part.statusCode, 206);
  assert.deepEqual(part.rawPayload, video.rawPayload.subarray(0, 32));
  for (const index of ["0", "4", "1.5", "999999999999999999999"])
    assert.equal(
      (await api.inject(base + "/puxada-alta-com-triangulo/images/" + index))
        .statusCode,
      404,
    );
  assert.equal((await api.inject(base + "/flexao/images/1")).statusCode, 404);
  assert.deepEqual(
    (await api.inject(base + "?q=puxada&muscle=lats&equipment=triangle-handle"))
      .json()
      .items.map((e) => e.id),
    [entry.id],
  );
});
test("galerias WebP e afundo sem arquivos repetidos", async () => {
  const seen = new Set();
  for (const [id, count] of [
    ["afundo-com-barra", 1],
    ["elevacao-de-pernas-no-banco", 2],
    ["elevacao-frontal-com-halteres", 3],
    ["triceps-frances-sentado", 3],
    ["agachamento-livre", 3],
    ["agachamento-lateral-alternado", 3],
    ["agachamento-com-salto", 3],
    ["afundo-livre", 3],
    ["ponte-de-gluteos-unilateral", 3],
    ["panturrilha-em-pe-na-maquina", 2],
    ["panturrilha-em-pe-livre", 3],
    ["ponte-de-gluteos", 2],
    ["barra-fixa-pegada-aberta", 3],
    ["remada-sentada-na-maquina", 3],
    ["puxada-alta-com-barra", 3],
    ["crucifixo-com-halteres", 3],
    ["supino-com-barra", 3],
    ["remada-baixa-na-polia", 3],
    ["remada-unilateral-com-halter", 3],
    ["remada-curvada-com-barra", 2],
  ]) {
    const exercise = (await api.inject(base + "/" + id)).json();
    const frames = exercise.images ?? [exercise.image];
    assert.equal(frames.length, count);
    for (const frame of frames) {
      const r = await api.inject(frame.url);
      assert.equal(r.headers["content-type"], "image/webp");
      assert.equal(r.rawPayload.toString("ascii", 8, 12), "WEBP");
      seen.add(r.rawPayload.toString("base64"));
    }
    assert.deepEqual(
      (await api.inject(base + "/" + id + "/image")).rawPayload,
      (await api.inject(frames[0].url)).rawPayload,
    );
  }
  assert.equal(seen.size, 54);
});
test("rosca concentrada permite busca parcial", async () => {
  const e = (await api.inject(base + "/rosca-concentrada")).json();
  const part = await api.inject({
    url: e.animation.url,
    headers: { range: "bytes=0-31" },
  });
  assert.equal(part.statusCode, 206);
  assert.equal(part.rawPayload.toString("ascii", 4, 8), "ftyp");
});
test("galerias e vídeos recuperados dos envios anteriores", async () => {
  const images = new Set();
  for (const [id, count, width] of [
    ["triceps-corda", 3, 720],
    ["afundo-com-barra", 1, 1080],
    ["abdominal-na-polia", 2, null],
  ]) {
    const e = (await api.inject(base + "/" + id)).json();
    const frames = e.images ?? [e.image];
    assert.equal(frames.length, count);
    for (const frame of frames) {
      const r = await api.inject(frame.url);
      assert.equal(r.headers["content-type"], "image/webp");
      images.add(r.rawPayload.toString("base64"));
    }
    if (!width) {
      assert.equal(e.animation, null);
      continue;
    }
    assert.equal(e.animation.width, width);
    const video = await api.inject({
      url: e.animation.url,
      headers: { range: "bytes=0-31" },
    });
    assert.equal(video.statusCode, 206);
    assert.equal(video.rawPayload.toString("ascii", 4, 8), "ftyp");
  }
  assert.equal(images.size, 6);
});

test("remada cavalinho com três posições e vídeo MP4", async () => {
  const id = "remada-cavalinho";
  const e = (await api.inject(base + "/" + id)).json();
  assert.equal(e.images.length, 3);
  assert.equal(e.image.url, e.images[0].url);
  const frames = new Set();
  for (const image of e.images) {
    const r = await api.inject(image.url);
    assert.equal(r.headers["content-type"], "image/webp");
    frames.add(r.rawPayload.toString("base64"));
  }
  assert.equal(frames.size, 3);
  const video = await api.inject({url:e.animation.url,headers:{range:"bytes=0-31"}});
  assert.equal(video.statusCode, 206);
  assert.equal(video.rawPayload.toString("ascii",4,8), "ftyp");
});
for (const id of [
  "desenvolvimento-com-halteres",
  "elevacao-lateral-com-halteres",
  "face-pull",
  "rosca-direta-com-halteres",
  "rosca-martelo",
  "supino-inclinado-com-halteres",
  "supino-com-halteres",
  "elevacao-frontal-com-halteres",
  "triceps-na-polia-com-barra-reta",
]) {
  test(id + " com três imagens e vídeo MP4", async () => {
    const e = (await api.inject(base + "/" + id)).json();
    assert.equal(e.images.length, 3);
    assert.equal(e.image.url, e.images[0].url);
    const frames = new Set();
    for (const image of e.images) {
      const r = await api.inject(image.url);
      assert.equal(r.headers["content-type"], "image/webp");
      frames.add(r.rawPayload.toString("base64"));
    }
    assert.equal(frames.size, 3);
    const video = await api.inject({url:e.animation.url,headers:{range:"bytes=0-31"}});
    assert.equal(video.statusCode, 206);
    assert.equal(video.rawPayload.toString("ascii",4,8), "ftyp");
  });
}
test("crossover na polia com três posições e vídeo MP4", async () => {
  const id = "crossover-na-polia";
  const e = (await api.inject(base + "/" + id)).json();
  assert.equal(e.images.length, 3);
  assert.equal(e.image.url, e.images[0].url);
  const frames = new Set();
  for (const image of e.images) {
    const r = await api.inject(image.url);
    assert.equal(r.headers["content-type"], "image/webp");
    frames.add(r.rawPayload.toString("base64"));
  }
  assert.equal(frames.size, 3);
  const video = await api.inject({url:e.animation.url,headers:{range:"bytes=0-31"}});
  assert.equal(video.statusCode, 206);
  assert.equal(video.rawPayload.toString("ascii",4,8), "ftyp");
});

test("tríceps francês mantém a galeria e serve o vídeo por intervalo", async () => {
  const path = base + "/triceps-frances-sentado";
  const exercise = (await api.inject(path)).json();
  assert.equal(exercise.images.length, 3);
  assert.equal(exercise.animation.url, path + "/animation");
  const video = await api.inject({
    url: exercise.animation.url,
    headers: { range: "bytes=0-31" },
  });
  assert.equal(video.statusCode, 206);
  assert.equal(video.headers["content-type"], "video/mp4");
  assert.equal(video.rawPayload.toString("ascii", 4, 8), "ftyp");
});
