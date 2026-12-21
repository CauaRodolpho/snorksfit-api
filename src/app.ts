import { readFile } from "node:fs/promises";
import Fastify from "fastify";
import swagger from "@fastify/swagger";
import ui from "@fastify/swagger-ui";
import { catalog } from "./catalog.js";
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const filter = { type: "string", minLength: 1, maxLength: 80 };
async function galleryFile(id: string, index: number, image: object) {
  const webp = "mimeType" in image && image.mimeType === "image/webp";
  const ext = webp ? "webp" : "png";
  return {
    type: "image/" + ext,
    bytes: await readFile(
      new URL("../assets/" + id + "-" + index + "." + ext, import.meta.url),
    ),
  };
}
export async function buildApp() {
  const api = Fastify({ ajv: { customOptions: { removeAdditional: false } } });
  await api.register(swagger, {
    openapi: { info: { title: "SnorksFit API", version: "0.1.0" } },
  });
  await api.register(ui, { routePrefix: "/docs" });
  api.get("/health", async () => ({ status: "ok" }));
  api.get<{
    Querystring: {
      q?: string;
      category?: string;
      muscle?: string;
      equipment?: string;
    };
  }>(
    "/api/v1/exercises",
    {
      schema: {
        summary: "Buscar exercícios",
        querystring: {
          type: "object",
          additionalProperties: false,
          properties: {
            q: filter,
            category: { type: "string", enum: ["home", "gym"] },
            muscle: filter,
            equipment: filter,
          },
        },
      },
    },
    async (req) => {
      const { q = "", category, muscle, equipment } = req.query;
      const items = catalog.filter(
        (e) =>
          (!category || e.category === category) &&
          (!muscle || e.primaryMuscles.includes(muscle)) &&
          (!equipment || e.equipment.includes(equipment)) &&
          normalize([e.name, e.englishName, e.id].join(" ")).includes(
            normalize(q),
          ),
      );
      return { total: items.length, items };
    },
  );
  api.get<{ Params: { id: string } }>(
    "/api/v1/exercises/:id",
    {
      schema: {
        summary: "Consultar pelo identificador",
        params: {
          type: "object",
          required: ["id"],
          properties: { id: filter },
        },
      },
    },
    async (req, reply) =>
      catalog.find((e) => e.id === req.params.id) ??
      reply.code(404).send({ error: "Exercício não encontrado" }),
  );
  api.get<{ Params: { id: string } }>(
    "/api/v1/exercises/:id/image",
    {
      schema: {
        summary: "Imagem principal do exercício",
        produces: ["image/webp", "image/png"],
      },
    },
    async (req, reply) => {
      const exercise = catalog.find((e) => e.id === req.params.id);
      if (!exercise?.image)
        return reply.code(404).send({ error: "Imagem indisponível" });
      if ("images" in exercise && exercise.images) {
        const file = await galleryFile(exercise.id, 1, exercise.images[1 - 1]);
        return reply
          .type(file.type)
          .header("Cache-Control", "public, max-age=3600")
          .send(file.bytes);
      }
      const bytes = await readFile(
        new URL("../assets/" + exercise.id + ".webp", import.meta.url),
      );
      return reply
        .type("image/webp")
        .header("Cache-Control", "public, max-age=3600")
        .send(bytes);
    },
  );
  api.get<{ Params: { id: string; index: string } }>(
    "/api/v1/exercises/:id/images/:index",
    {
      schema: {
        summary: "Imagem da galeria do exercício",
        produces: ["image/png", "image/webp"],
      },
    },
    async (req, reply) => {
      const exercise = catalog.find((e) => e.id === req.params.id);
      if (
        !exercise ||
        !("images" in exercise) ||
        !exercise.images ||
        !/^[1-9]\d*$/.test(req.params.index)
      )
        return reply.code(404).send({ error: "Imagem indisponível" });
      const index = Number(req.params.index);
      if (!Number.isSafeInteger(index) || index > exercise.images.length)
        return reply.code(404).send({ error: "Imagem indisponível" });
      {
        const file = await galleryFile(
          exercise.id,
          index,
          exercise.images[index - 1],
        );
        return reply
          .type(file.type)
          .header("Cache-Control", "public, max-age=3600")
          .send(file.bytes);
      }
    },
  );
  api.get<{ Params: { id: string } }>(
    "/api/v1/exercises/:id/animation",
    { schema: { summary: "Vídeo MP4 do exercício", produces: ["video/mp4"] } },
    async (req, reply) => {
      const exercise = catalog.find((e) => e.id === req.params.id);
      if (!exercise?.animation)
        return reply.code(404).send({ error: "Animação indisponível" });
      const bytes = await readFile(
        new URL("../assets/" + exercise.id + ".mp4", import.meta.url),
      );
      reply
        .header("Accept-Ranges", "bytes")
        .header("Cache-Control", "public, max-age=3600");
      const range = req.headers.range;
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        let start = 0,
          end = bytes.length - 1;
        if (!match || (!match[1] && !match[2]))
          return reply
            .code(416)
            .header("Content-Range", `bytes */${bytes.length}`)
            .send();
        if (!match[1]) start = Math.max(0, bytes.length - Number(match[2]));
        else {
          start = Number(match[1]);
          if (match[2]) end = Math.min(Number(match[2]), end);
        }
        if (
          !Number.isSafeInteger(start) ||
          !Number.isSafeInteger(end) ||
          start > end ||
          start >= bytes.length
        )
          return reply
            .code(416)
            .header("Content-Range", `bytes */${bytes.length}`)
            .send();
        return reply
          .code(206)
          .type("video/mp4")
          .header("Content-Range", `bytes ${start}-${end}/${bytes.length}`)
          .send(bytes.subarray(start, end + 1));
      }
      return reply.type("video/mp4").send(bytes);
    },
  );
  return api;
}
