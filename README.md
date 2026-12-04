# Protótipo de Comunicação AAC

Prancha de comunicação aumentativa e alternativa (AAC) em português, criada
como protótipo para ajudar em momentos em que falar fica difícil — por
exemplo, durante exaustão ou shutdown.

O app tem botões grandes para tocar e falar por você, com frases prontas em
categorias (Rápido, Básico, Como me sinto, Preciso, Sensações e Social), uma
barra para montar frases, modo calmo e ajuste de velocidade da voz. Na aba
Meus botões, dá para criar frases próprias com ícone e cor, e gravar com a
própria voz pelo microfone. Sem gravação, o app lê a frase em voz alta.

Paleta cozy: creme, terracota, sálvia, manteiga e pedra, com modo escuro em
marrom quente.

> **Atenção: isto é apenas um protótipo.** A ideia é expandir o projeto para
> que ele possa ser usado direto no navegador e com outros assistentes além
> do Muse — sem depender do runtime do Muse. Essa expansão ainda está por
> fazer.

## Origem

Protótipo criado com a ajuda do Muse, assistente pessoal da Denise. O código
foi exportado do espaço (Space) do Muse e publicado aqui para versionar as
alterações: cada mudança pedida ao Muse vira um commit neste repositório.

## Como é feito

- Cliente React + TypeScript em `client/` (`client/src/App.tsx`)
- Ações do servidor em `server/src/actions.ts` e esquema em
  `server/src/schema.ts`
- Migrações Drizzle em `drizzle/`
- `space.json` descreve o espaço no Muse (runtime TypeScript)

O projeto foi feito para rodar como um espaço do Muse. A dependência
`@hatch/space-sdk` no `package.json` aponta para o runtime do Muse
(`file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz`) e só existe
nesse ambiente — fora dele, o `bun install` não vai encontrar esse pacote.

## Rodar no Muse

As alterações neste repositório não atualizam o espaço sozinhas. Para aplicar
uma mudança, peça ao Muse para editar o espaço; depois, exporte o código
novamente e suba o commit aqui.

## Licença

Sem licença definida ainda.
