/**
 * Roda `fn` logo depois do efeito atual terminar (micro-tarefa), em vez de dentro dele (v0.37.5).
 * Para efeitos que só leem algo do navegador (localStorage, lista de campanhas) ao abrir a tela:
 * mudar o estado *dentro* do efeito faz o React desenhar a tela duas vezes seguidas; assim fica uma só.
 */
export function depois(fn: () => unknown) { queueMicrotask(() => { void fn() }) }
