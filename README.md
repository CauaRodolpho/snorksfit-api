<div align="center">

# SnorksFit API

**Catálogo de exercícios para casa e academia**

[![Testes](https://github.com/CauaRodolpho/snorksfit-api/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/CauaRodolpho/snorksfit-api/actions/workflows/ci.yml)
[![Versão](https://img.shields.io/github/package-json/v/CauaRodolpho/snorksfit-api)](package.json)
![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-317448)
[![Código MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-2463aa)](LICENSE)

[Primeiros passos](#primeiros-passos) · [Referência da API](docs/API.md) · [Contribuir](CONTRIBUTING.md) · [Relatar problema](https://github.com/CauaRodolpho/snorksfit-api/issues)

</div>

O SnorksFit oferece ao SnorksLife e a outros aplicativos uma API de leitura para pesquisar exercícios por nome, músculo, equipamento ou ambiente. As fichas incluem nomes em português e inglês e podem trazer imagens e vídeos. A consulta local funciona sem banco de dados ou chave de acesso.

## Puxada alta com triângulo

| Braços elevados | Puxador próximo ao peito | Segunda vista da contração |
| :---: | :---: | :---: |
| ![Braços elevados](assets/puxada-alta-com-triangulo-1.png) | ![Puxador junto ao peito](assets/puxada-alta-com-triangulo-2.png) | ![Segunda vista](assets/puxada-alta-com-triangulo-3.png) |

[Ver vídeo da puxada](assets/puxada-alta-com-triangulo.mp4) · [Agachamento com barra](assets/agachamento-com-barra.webp) · [Elevação de pernas](assets/elevacao-de-pernas-no-banco.mp4)

A ficha de elevação de pernas mantém o nome “no banco” do arquivo original, embora o banco não apareça no vídeo. As mídias são ilustrativas e não passaram por validação profissional de técnica.

## Primeiros passos

Use Node.js 22 ou superior e npm.

```sh
git clone https://github.com/CauaRodolpho/snorksfit-api.git
cd snorksfit-api
npm ci
npm test
npm start
```

Abra o [Swagger local](http://127.0.0.1:3000/docs/) ou consulte a [ficha da puxada](http://127.0.0.1:3000/api/v1/exercises/puxada-alta-com-triangulo). Em outro terminal, experimente a busca por exercícios com cabo.

```sh
curl "http://127.0.0.1:3000/api/v1/exercises?equipment=cable"
```

O comando `npm test` compila e testa. Para compilar separadamente, use `npm run build`. Configure `HOST` e `PORT` para substituir os padrões `127.0.0.1` e `3000`. Mantenha `assets/` ao lado de `dist/` ao publicar.

## Organização do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| [Catálogo](src/catalog.ts) | Fichas, identificadores e metadados das mídias |
| [Aplicação](src/app.ts) | Rotas Fastify, filtros, Swagger e entrega de arquivos |
| [Servidor](src/server.ts) | Inicialização e endereço de escuta |
| [Testes](test/api.mjs) | Verificação das respostas HTTP |
| [Integração contínua](.github/workflows/ci.yml) | Validação de pushes e pull requests |

## Próximas etapas

- Ampliar o catálogo e revisar as instruções de execução.
- Avaliar PostgreSQL com Prisma e hospedagem separada para as animações.
- Configurar limites de requisições e acesso de aplicativos web antes da abertura pública do serviço.

## Autoria e licenças

Cauã Rodolpho definiu a proposta, os exercícios iniciais e a direção visual. O ChatGPT/Codex auxiliou no desenvolvimento, nos testes e nos protótipos 3D. A [licença MIT](LICENSE) cobre o código original da API. As imagens e os vídeos fornecidos por Cauã têm condições de uso próprias. Confirme as permissões antes de redistribuí-los.

Nos protótipos de animação feitos separadamente com Blender e Python, utilizamos o modelo masculino da biblioteca [ecorche-body 0.3.2](https://www.npmjs.com/package/ecorche-body/v/0.3.2), de Aygun Alp Kagan. A base corporal e os pesos vêm do MakeHuman (CC0). O mapa muscular deriva de Z-Anatomy / BodyParts3D ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Adaptamos poses, roupas, equipamentos e acabamento visual. A biblioteca não é uma dependência da API. Os modelos e vídeos desses protótipos permanecem fora do repositório.

## Sequências de movimento

| Exercício | Imagens | Vídeo |
| --- | --- | --- |
| Desenvolvimento com halteres sentado | [Início](assets/desenvolvimento-com-halteres-1.webp) · [Subida](assets/desenvolvimento-com-halteres-2.webp) · [Elevação parcial](assets/desenvolvimento-com-halteres-3.webp) | [MP4 quadrado](assets/desenvolvimento-com-halteres.mp4) |
| Elevação frontal com halteres | [Início](assets/elevacao-frontal-com-halteres-1.webp) · [À frente das coxas](assets/elevacao-frontal-com-halteres-2.webp) · [Topo](assets/elevacao-frontal-com-halteres-3.webp) | [MP4 quadrado](assets/elevacao-frontal-com-halteres.mp4) |
| Elevação lateral com halteres | [Início](assets/elevacao-lateral-com-halteres-1.webp) · [Subida](assets/elevacao-lateral-com-halteres-2.webp) · [Topo](assets/elevacao-lateral-com-halteres-3.webp) | [MP4 quadrado](assets/elevacao-lateral-com-halteres.mp4) |
| Crossover na polia | [Abertura](assets/crossover-na-polia-1.webp) · [Aproximação](assets/crossover-na-polia-2.webp) · [Fechamento](assets/crossover-na-polia-3.webp) | [MP4 quadrado](assets/crossover-na-polia.mp4) |
| Supino com halteres | [Topo](assets/supino-com-halteres-1.webp) · [Posição baixa](assets/supino-com-halteres-2.webp) · [Variação](assets/supino-com-halteres-3.webp) | [MP4 quadrado](assets/supino-com-halteres.mp4) |
| Supino inclinado com halteres | [Posição baixa](assets/supino-inclinado-com-halteres-1.webp) · [Variação](assets/supino-inclinado-com-halteres-2.webp) · [Topo](assets/supino-inclinado-com-halteres-3.webp) | [MP4 quadrado](assets/supino-inclinado-com-halteres.mp4) |
| Face pull na polia com corda | [Início](assets/face-pull-1.webp) · [Puxada](assets/face-pull-2.webp) · [Final](assets/face-pull-3.webp) | [MP4 quadrado](assets/face-pull.mp4) |
| Puxada alta com barra | [Início](assets/puxada-alta-com-barra-1.webp) · [Puxada](assets/puxada-alta-com-barra-2.webp) · [Variação](assets/puxada-alta-com-barra-3.webp) | Pendente |
| Crucifixo com halteres | [Abertura](assets/crucifixo-com-halteres-1.webp) · [Subida](assets/crucifixo-com-halteres-2.webp) · [Fechamento](assets/crucifixo-com-halteres-3.webp) | Pendente |
| Supino com barra | [Posição baixa](assets/supino-com-barra-1.webp) · [Subida](assets/supino-com-barra-2.webp) · [Topo](assets/supino-com-barra-3.webp) | Pendente |
| Remada cavalinho | [Início](assets/remada-cavalinho-1.webp) · [Meio](assets/remada-cavalinho-2.webp) · [Final](assets/remada-cavalinho-3.webp) | [MP4 quadrado](assets/remada-cavalinho.mp4) |
| Remada sentada na máquina | [Início](assets/remada-sentada-na-maquina-1.webp) · [Puxada](assets/remada-sentada-na-maquina-2.webp) · [Final](assets/remada-sentada-na-maquina-3.webp) | Pendente |
| Remada baixa na polia | [Início](assets/remada-baixa-na-polia-1.webp) · [Puxada](assets/remada-baixa-na-polia-2.webp) · [Final](assets/remada-baixa-na-polia-3.webp) | Pendente |
| Remada unilateral com halter | [Início](assets/remada-unilateral-com-halter-1.webp) · [Puxada](assets/remada-unilateral-com-halter-2.webp) · [Final](assets/remada-unilateral-com-halter-3.webp) | Pendente |
| Remada curvada com barra | [Início](assets/remada-curvada-com-barra-1.webp) · [Final](assets/remada-curvada-com-barra-2.webp) | Pendente |
| Barra fixa com pegada aberta | [Suspensão](assets/barra-fixa-pegada-aberta-1.webp) · [Subida](assets/barra-fixa-pegada-aberta-2.webp) · [Topo](assets/barra-fixa-pegada-aberta-3.webp) | Pendente |
| Rosca direta com halteres | [Início](assets/rosca-direta-com-halteres-1.webp) · [Subida](assets/rosca-direta-com-halteres-2.webp) · [Topo](assets/rosca-direta-com-halteres-3.webp) | [MP4 quadrado](assets/rosca-direta-com-halteres.mp4) |
| Rosca martelo | [Início](assets/rosca-martelo-1.webp) · [Subida](assets/rosca-martelo-2.webp) · [Topo](assets/rosca-martelo-3.webp) | [MP4 quadrado](assets/rosca-martelo.mp4) |
| Tríceps na polia com barra reta | [Início](assets/triceps-na-polia-com-barra-reta-1.webp) · [Descida](assets/triceps-na-polia-com-barra-reta-2.webp) · [Extensão](assets/triceps-na-polia-com-barra-reta-3.webp) | [MP4 quadrado](assets/triceps-na-polia-com-barra-reta.mp4) |
| Tríceps corda | [Início](assets/triceps-corda-1.webp) · [Meio](assets/triceps-corda-2.webp) · [Final](assets/triceps-corda-3.webp) | [MP4 quadrado](assets/triceps-corda.mp4) |
| Tríceps francês sentado com halter | [Início](assets/triceps-frances-sentado-1.webp) · [Descida](assets/triceps-frances-sentado-2.webp) · [Posição baixa](assets/triceps-frances-sentado-3.webp) | [MP4 quadrado](assets/triceps-frances-sentado.mp4) |
| Afundo com barra | [Posição baixa](assets/afundo-com-barra.webp) | [MP4 quadrado](assets/afundo-com-barra.mp4) |
| Agachamento livre | [Em pé](assets/agachamento-livre-1.webp) · [Descida](assets/agachamento-livre-2.webp) · [Posição baixa](assets/agachamento-livre-3.webp) | Pendente |
| Agachamento lateral alternado | [Centro](assets/agachamento-lateral-alternado-1.webp) · [Esquerda](assets/agachamento-lateral-alternado-2.webp) · [Direita](assets/agachamento-lateral-alternado-3.webp) | Pendente |
| Agachamento com salto | [Em pé](assets/agachamento-com-salto-1.webp) · [Agachamento](assets/agachamento-com-salto-2.webp) · [Salto](assets/agachamento-com-salto-3.webp) | Pendente |
| Afundo livre | [Em pé](assets/afundo-livre-1.webp) · [Passada](assets/afundo-livre-2.webp) · [Posição baixa](assets/afundo-livre-3.webp) | Pendente |
| Ponte de glúteos unilateral | [Início](assets/ponte-de-gluteos-unilateral-1.webp) · [Subida](assets/ponte-de-gluteos-unilateral-2.webp) · [Topo](assets/ponte-de-gluteos-unilateral-3.webp) | Pendente |
| Elevação de panturrilha em pé na máquina | [Início](assets/panturrilha-em-pe-na-maquina-1.webp) · [Topo](assets/panturrilha-em-pe-na-maquina-2.webp) | Pendente |
| Elevação de panturrilha em pé sem equipamento | [Início](assets/panturrilha-em-pe-livre-1.webp) · [Subida](assets/panturrilha-em-pe-livre-2.webp) · [Topo](assets/panturrilha-em-pe-livre-3.webp) | Pendente |
| Ponte de glúteos | [Início](assets/ponte-de-gluteos-1.webp) · [Quadril elevado](assets/ponte-de-gluteos-2.webp) | Pendente |
| Abdominal na polia | [Início](assets/abdominal-na-polia-1.webp) · [Flexão](assets/abdominal-na-polia-2.webp) | Pendente |

Cauã forneceu as ilustrações e os vídeos. O vídeo de tríceps corda foi gerado com Gemini. Os quatorze vídeos quadrados têm quatro segundos e não incluem áudio. No face pull, a volta reproduz a puxada em sentido inverso. No crossover, o fechamento reproduz a abertura em sentido inverso. No supino inclinado, a subida usa a descida invertida. No afundo, a volta reproduz a descida em sentido inverso para completar o ciclo. As imagens do abdominal não mostram o assento.
