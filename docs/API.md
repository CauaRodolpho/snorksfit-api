# Referência da SnorksFit API

[Início](../README.md) · [Swagger local](http://127.0.0.1:3000/docs/) · [OpenAPI local](http://127.0.0.1:3000/docs/json)

Todas as rotas abaixo aceitam GET. A origem local padrão é `http://127.0.0.1:3000`. Substitua `:id` pelo identificador da ficha.

| Caminho | Retorno |
| --- | --- |
| `/health` | Estado do serviço |
| `/api/v1/exercises` | JSON com `total` e `items` |
| `/api/v1/exercises/:id` | Ficha individual |
| `/api/v1/exercises/:id/image` | Imagem principal em PNG ou WebP |
| `/api/v1/exercises/:id/images/:index` | PNG ou WebP da galeria, a partir do índice 1 |
| `/api/v1/exercises/:id/animation` | Vídeo MP4 |

## Encontrar um exercício

Combine filtros na listagem. A consulta abaixo retorna a flexão de braços.

```sh
curl "http://127.0.0.1:3000/api/v1/exercises?category=home&muscle=triceps"
```

| Parâmetro | Como usar |
| --- | --- |
| `q` | Parte do nome em português ou inglês ou do ID. A busca ignora acentos e maiúsculas. |
| `category` | `gym` ou `home` |
| `muscle` | Código presente em `primaryMuscles`, como `lats` |
| `equipment` | Código presente em `equipment`, como `cable` |

Uma busca sem correspondências retorna 200 com lista vazia. Uma categoria inválida ou parâmetro desconhecido retorna 400. IDs, índices e mídias indisponíveis retornam 404.

## Consumir a galeria

Exemplo para Node.js 22 em um arquivo `.mjs`.

```js
const origin = 'http://127.0.0.1:3000'
const id = 'puxada-alta-com-triangulo'
const response = await fetch(origin + '/api/v1/exercises/' + id)
if (!response.ok) throw new Error(String(response.status))
const exercise = await response.json()
const gallery = exercise.images?.length
  ? exercise.images
  : [exercise.image].filter(Boolean)
for (const item of gallery) {
  console.log(item.alt, new URL(item.url, origin).href)
}
if (exercise.animation) {
  console.log(new URL(exercise.animation.url, origin).href)
}
```

A capa pode repetir o primeiro item da galeria. Use os campos `alt`, `width` e `height` para apresentar a mídia sem cortes. Oculte o player quando `animation` for nulo. Para vídeo, prefira `controls playsinline preload="metadata"`. O servidor aceita um intervalo de bytes por requisição. Um intervalo válido retorna 206 e um intervalo inválido retorna 416.
