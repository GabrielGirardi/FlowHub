<div align="center">

# FlowHub

**Foco, tarefas, notas e ferramentas em um só lugar, do jeito que você trabalha.**

Grátis, sem conta e sem servidor. Seus dados ficam no seu navegador.

[**Abrir o FlowHub**](https://flow-hub-sable.vercel.app) · [Relatar um problema](https://github.com/GabrielGirardi/FlowHub/issues) · [Contribuir](#contribuir)

[![Build](https://github.com/GabrielGirardi/FlowHub/actions/workflows/webpack.yml/badge.svg)](https://github.com/GabrielGirardi/FlowHub/actions/workflows/webpack.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-1f8a70)](LICENSE)

<img src=".github/images/hoje.png" alt="Tela Hoje, com o relógio de foco sobre uma paisagem de serra e a lista de tarefas do dia" width="900">

</div>

## O que ele faz

- **Menu sob medida.** Você conta o que faz (programa, desenha, estuda, cria conteúdo) e o menu se monta. Depois dá para reordenar, tirar e pôr ferramentas em Personalizar.
- **Paisagem viva.** O sol cruza o céu durante o foco, e cada sessão completa planta uma árvore ou acende janelas. São seis temas.
- **Tarefas em lista ou quadro.** Escreva `Enviar proposta ! #trabalho amanhã 2x` e o FlowHub entende prioridade, tema, dia e duração.
- **IA aberta e local.** É opcional e roda no seu aparelho, então a conversa não sai dele.
- **Feito também para o celular.** Deslize para concluir ou adiar tarefas, arraste cards e feche janelas puxando para baixo.
- **Ferramentas do dia a dia.** Notas, flashcards, snippets, paletas de cores, tipografia, JSON, dados de teste, checklists, conversor de moedas e outras.
- **Português e inglês.**

| Foco, no tema Cidade | Quadro, no tema Litoral |
| --- | --- |
| ![Relógio de foco sobre prédios à noite](.github/images/foco.png) | ![Quadro com as colunas A fazer, Em andamento e Feito](.github/images/quadro.png) |

<div align="center">
<img src=".github/images/celular.png" alt="Quatro telas do FlowHub no celular: Hoje, Tarefas, Foco e Menu" width="900">
</div>

## Seus dados

Tudo fica no `localStorage` do navegador. Limpar os dados do site apaga tudo, então baixe uma cópia em **Personalizar** de vez em quando. O mesmo lugar restaura a cópia em outro aparelho.

## A IA

O assistente baixa o [Qwen 3.5](https://huggingface.co/Qwen) (Apache 2.0) e roda no navegador com [WebLLM](https://github.com/mlc-ai/web-llm). Precisa de WebGPU e de um download de 1,1 GB, ou 450 MB na versão leve.

- **Sem a IA**, planejar o dia, dividir tarefas e resumir notas funcionam por regras.
- **Proteções.** Pedidos claramente impróprios são recusados antes de chegar ao modelo, e quem desabafa ou fala em se machucar recebe o contato do CVV (188), sem passar pela IA. Os filtros ficam em `src/ai/guard.ts`.
- **Limites.** O modelo é pequeno e erra, e nenhum filtro pega tudo. Confira o que importa.

## Rodar no seu computador

Precisa do Node 18 ou mais novo.

```sh
git clone https://github.com/GabrielGirardi/FlowHub.git
cd FlowHub
npm install
npm run dev
```

| Comando | Para quê |
| --- | --- |
| `npm run dev` | Desenvolvimento |
| `npm test` | Testes |
| `npm run lint` | ESLint |
| `npm run build` | Versão de produção, em `dist/` |

Feito com React 19, TypeScript, Vite, Tailwind CSS 4 e Framer Motion.

## Contribuir

Ideias, correções e traduções são bem-vindas. Para algo grande, abra uma [issue](https://github.com/GabrielGirardi/FlowHub/issues) antes, para combinarmos o caminho.

1. Faça um fork e crie uma branch.
2. Rode `npm test`, `npm run lint` e `npm run build`.
3. Abra o PR contando o que muda para quem usa. Se mexer na tela, inclua uma imagem.

| Pasta | Conteúdo |
| --- | --- |
| `src/tools.tsx` | Lista de ferramentas. Uma nova entra aqui e aparece no menu, na busca e nas rotas |
| `src/profiles.ts` | Perfis das boas-vindas e o menu que cada um recebe |
| `src/store/` | Estado, gravação no `localStorage` e importação dos dados da v1 |
| `src/scene/` | Paisagem e temas |
| `src/ai/` | Modelo local, proteções, regras e prompts |
| `src/i18n/en.json` | Inglês. A chave é o texto em português, e um teste acusa tradução faltando |

## Planejado

- Conta e sincronização entre aparelhos.
- IA em servidor, para aparelhos sem WebGPU e modelos maiores.

## Licença

[MIT](LICENSE)
