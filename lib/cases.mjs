import { run as wrongServer } from '../cases/01-wrong-server/index.mjs';
import { run as hiddenExit } from '../cases/02-hidden-exit/index.mjs';
import { run as weakTest } from '../cases/03-weak-test/index.mjs';

export const cases = [
  { id: 1, slug: '01-wrong-server', run: wrongServer },
  { id: 2, slug: '02-hidden-exit', run: hiddenExit },
  { id: 3, slug: '03-weak-test', run: weakTest },
];

export async function runLab(selected = cases) {
  const results = [];
  for (const { id, slug, run } of selected) {
    try {
      const evidence = await run();
      results.push({ id, slug, reproduced: true, evidence });
    } catch (error) {
      const hint = error.code === 'ENOENT' ? ' Install Bash and tail or try WSL.'
        : ['EPERM', 'EACCES'].includes(error.code) && id === 1 ? ' Allow local loopback sockets.' : '';
      results.push({ id, slug, reproduced: false, error: error.message + hint });
    }
  }
  const reproduced = results.filter(r => r.reproduced).length;
  return { schema: 1, node: process.version, total: results.length, reproduced, results };
}
