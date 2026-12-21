# SnorksFit API

Catálogo aberto de exercícios de casa e academia para o SnorksLife e outros aplicativos. Esta primeira versão oferece consultas em JSON com Node.js, TypeScript e Fastify. Os sete registros atuais ficam em `src/catalog.ts`. A API é somente leitura e roda sem banco ou chave externa.

## Executar localmente

Com Node.js 22 ou superior e npm, execute na raiz do projeto

```sh
npm ci
npm test
npm start
```

Os testes compilam o TypeScript antes de rodar. Para compilar separadamente, use `npm run build`. Abra [Swagger](http://127.0.0.1:3000/docs/) ou consulte [o catálogo](http://127.0.0.1:3000/api/v1/exercises). As variáveis HOST e PORT substituem os valores padrão 127.0.0.1 e 3000.

## Consultas

| GET | Resultado |
| --- | --- |
| /health | Estado do serviço |
| /api/v1/exercises | Total e lista de exercícios |
| /api/v1/exercises/triceps-corda | Ficha individual pelo ID |
| /api/v1/exercises?category=home&muscle=triceps | Flexão de braços |
| /docs/json | Contrato OpenAPI |

Combine `category` (home ou gym), `muscle` e `equipment` pelos códigos presentes no catálogo. O filtro `q` aceita nomes em português e inglês, ignora acentos e distingue exercícios pelo ID. Filtros inválidos geram HTTP 400. Um ID inexistente retorna 404. Buscas sem resultado retornam 200 com lista vazia.

```js
const response = await fetch('http://127.0.0.1:3000/api/v1/exercises/triceps-corda')
if (!response.ok) throw new Error(String(response.status))
const exercise = await response.json()
console.log(exercise.name)
```

## Mídia e créditos

O campo `animation` pode conter uma URL relativa à origem da API, `mimeType`, dimensões, duração e descrição. Quando for `null`, o consumidor deve ocultar o player.

Nos protótipos de animação feitos separadamente com Blender e Python, utilizamos o modelo masculino da biblioteca [ecorche-body 0.3.2](https://www.npmjs.com/package/ecorche-body/v/0.3.2), de Aygun Alp Kagan. A base corporal e os pesos vêm do MakeHuman (CC0). O mapa muscular deriva de Z-Anatomy / BodyParts3D ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Adaptamos poses, roupas, equipamentos e acabamento visual. A biblioteca não é uma dependência da API. Os modelos e vídeos desses protótipos permanecem fora do repositório.

## Desenvolvimento

Cauã Rodolpho definiu a proposta, os exercícios iniciais e a direção visual. O ChatGPT/Codex auxiliou na implementação da API, nos testes e na criação dos protótipos 3D. A licença MIT cobre o código original desta API. Recursos externos mantêm suas licenças.

Para contribuir, adicione um ID único ao catálogo, documente a origem de qualquer ilustração e rode os testes antes de abrir um pull request. O fluxo do GitHub Actions repete a verificação em pushes e pull requests.

Próximas etapas incluem ampliar o catálogo, revisar as instruções de execução, integrar PostgreSQL com Prisma e hospedar as animações aprovadas separadamente. Antes da abertura do serviço ao público, configurar limites de requisições e acesso de aplicativos web.

## Agachamento com barra

<img src="assets/agachamento-com-barra.webp" width="400" alt="Posição inicial do agachamento com barra">

Ilustração fornecida por Cauã Rodolpho. A licença MIT do código não abrange essa imagem. A ficha mostra a posição inicial do exercício. Para manter as proporções, exiba a imagem inteira em um quadro quadrado usando `object-fit: contain`.

A listagem e a ficha individual retornam `image` com URL relativa à origem da API, texto alternativo, largura e altura. Quando esse campo for nulo, oculte a ilustração. Para consultar o arquivo diretamente, use `GET /api/v1/exercises/agachamento-com-barra/image`. Ao instalar a API, preserve a pasta assets ao lado de dist.

## Elevação de pernas no banco

Vídeo MP4 fornecido por Cauã Rodolpho: 1280×720, aproximadamente 4 segundos. O banco não aparece na animação; o nome segue o arquivo enviado. A inclusão é ilustrativa e não constitui revisão profissional da execução. A licença MIT do código não abrange automaticamente este vídeo.

Ficha: `GET /api/v1/exercises/elevacao-de-pernas-no-banco`. Vídeo: `GET /api/v1/exercises/elevacao-de-pernas-no-banco/animation`. O endpoint aceita Range para reprodução e busca. Preserve `assets` junto de `dist` ao publicar. No consumidor, use `<video controls playsinline preload="metadata">` e resolva a URL em relação à origem da API.

## Puxada alta com triângulo

Ficha `GET /api/v1/exercises/puxada-alta-com-triangulo`, com três imagens PNG originais em `images` e vídeo MP4 em `animation` (1920×1080, aproximadamente 4 segundos). O campo `image` mantém a imagem principal para compatibilidade. A imagem principal também está em `/image`; a galeria usa `/images/1`, `/images/2` e `/images/3`. Vídeo em `/animation`, com suporte a Range. Todos os caminhos são relativos à origem da API. Arquivos fornecidos pelo responsável; a licença MIT do código não se estende automaticamente às mídias. Imagens ilustrativas, sem certificação de técnica.
