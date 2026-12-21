import { readFile } from "node:fs/promises";
import Fastify from "fastify";
import swagger from "@fastify/swagger";
import ui from "@fastify/swagger-ui";
import { catalog } from "./catalog.js";
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const filter = { type: "string", minLength: 1, maxLength: 80 };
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
        summary: "Ilustração WebP do exercício",
        produces: ["image/webp"],
      },
    },
    async (req, reply) => {
      const exercise = catalog.find((e) => e.id === req.params.id);
      if (!exercise?.image)
        return reply.code(404).send({ error: "Imagem indisponível" });
      const bytes = await readFile(
        new URL("../assets/" + exercise.id + ".webp", import.meta.url),
      );
      return reply
        .type("image/webp")
        .header("Cache-Control", "public, max-age=3600")
        .send(bytes);
    },
  );
  return api;
}
