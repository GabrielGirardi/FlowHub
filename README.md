# FlowHub

Um espaço de trabalho no navegador: foco, tarefas, notas, IA e ferramentas que se ajustam ao que você faz. Não há conta nem servidor, e tudo fica salvo no `localStorage`.

- **Menu sob medida.** Nas boas-vindas você diz o que faz (programa, desenha, estuda, cria conteúdo) e o menu se monta. Depois dá para reordenar, tirar e pôr ferramentas em Personalizar.
- **Paisagem viva.** O sol cruza o céu durante a sessão de foco, e cada sessão completa planta uma árvore ou acende janelas. São seis temas.
- **IA aberta e local.** O assistente baixa o Qwen 3.5 (Apache 2.0) e roda no aparelho, com [WebLLM](https://github.com/mlc-ai/web-llm). É opcional e precisa de WebGPU. Sem ela, planejar o dia, dividir tarefas e resumir notas funcionam por regras.
- **Celular.** Deslize para concluir ou adiar tarefas, arraste cards no quadro e feche janelas puxando para baixo.
- **Português e inglês.**

## Rodar

```sh
npm install
npm run dev      # desenvolvimento
npm test         # testes
npm run build    # produção, em dist/
```

## Onde fica cada coisa

| Pasta | Conteúdo |
| --- | --- |
| `src/tools.tsx` | Lista de ferramentas. Uma nova entra aqui e aparece no menu, na busca e nas rotas |
| `src/profiles.ts` | Perfis das boas-vindas e o menu que cada um recebe |
| `src/store/` | Estado, gravação no `localStorage` e importação dos dados da v1 |
| `src/scene/` | Paisagem e temas |
| `src/ai/` | Modelo local, regras e prompts |
| `src/i18n/en.json` | Inglês. A chave é o texto em português, e um teste acusa tradução faltando |

## Planejado

- IA em servidor, para aparelhos sem WebGPU e modelos maiores.
- Conta e sincronização entre aparelhos.
