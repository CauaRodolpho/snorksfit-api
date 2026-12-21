# Como contribuir

[Visão geral](README.md) · [Referência da API](docs/API.md)

## Preparar uma alteração

1. Crie uma branch a partir da `main` atualizada. Use Node.js 22 ou superior e execute `npm ci`.
2. Para incluir uma ficha, edite [src/catalog.ts](src/catalog.ts). Escolha um ID único em minúsculas com hífens. Inclua nomes em português e inglês e reutilize os códigos de equipamento e músculo quando possível.
3. Mantenha `image` e `animation` como `null` quando indisponíveis. Inclua `images` apenas para galerias. Confira texto alternativo, dimensões e ordem das imagens.
4. Para uma rota nova, atualize [src/app.ts](src/app.ts), os testes e a referência da API. Preserve o comportamento das rotas existentes.
5. Rode `npm test`. O comando compila o TypeScript e executa os testes. Confira também as URLs no Swagger local após `npm start`.

## Mídias

O servidor procura arquivos em `assets/`. A capa avulsa usa `<id>.webp`. Uma galeria usa `<id>-1.png`, `<id>-2.png` e assim por diante. Para WebP use a mesma numeração e declare os quadros com `gallery` em `src/catalog.ts`. O vídeo usa `<id>.mp4`. Verifique o `.gitignore` e confira os arquivos selecionados com `git status`.

No pull request, informe origem, autorização de distribuição, créditos, uso de IA e eventuais limitações visuais. Identifique quais fases do movimento estão representadas. Não apresente ilustrações como validação profissional.

## Revisão e versões

Descreva a alteração, os testes feitos e um exemplo de consulta. O GitHub Actions executa a validação em pushes e pull requests.

Como convenção para futuras versões, use correções para ajustes compatíveis, versões menores para novos recursos e versões maiores para mudanças incompatíveis. Ao publicar uma versão, mantenha a versão do pacote, o lockfile e o Swagger em sincronia. Documente impactos nos consumidores antes de mudar a rota `/api/v1`.
