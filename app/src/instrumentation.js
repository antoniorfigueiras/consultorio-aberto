// O Next chama isto uma vez, quando o servidor arranca: liga as tarefas periódicas (lib/tarefas.js).
// Durante a compilação (npm run build) não liga nada.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  const { agendarTarefas } = await import('./lib/tarefas');
  agendarTarefas();
}
