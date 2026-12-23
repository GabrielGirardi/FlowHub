export const EXTERNAL_AI = [
  { name: 'Claude', url: 'https://claude.ai/new?q=' },
  { name: 'ChatGPT', url: 'https://chatgpt.com/?q=' },
  { name: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
]
export const askUrl = (base: string, question: string) => base + encodeURIComponent(question)
export const openTab = (url: string) => window.open(url, '_blank', 'noopener')
