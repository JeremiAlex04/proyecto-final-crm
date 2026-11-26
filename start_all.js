const { spawn, fork, execSync } = require('child_process');
const path = require('path');

const baseDir = __dirname;

console.log('=======================================================================');
console.log('    PLATAFORMA CRM CRUZ DEL SUR - SERVICIOS UNIFICADOS');
console.log('=======================================================================\n');

const services = [
  { name: 'Legacy SOAP (4004)', dir: 'services/legacy-soap', script: 'src/index.js' },
  { name: 'SOA Adapter (4002)', dir: 'services/soa-adapter', script: 'src/index.js' },
  { name: 'CRM Core    (4001)', dir: 'services/crm-core', script: 'src/index.js' },
  { name: 'SLA Worker  (4003)', dir: 'services/sla-worker', script: 'src/index.js' },
];

const processes = [];

services.forEach(srv => {
  const fullDir = path.join(baseDir, srv.dir);
  const fullScript = path.join(fullDir, srv.script);
  console.log(`[INICIO] ${srv.name}...`);
  const child = fork(fullScript, [], { cwd: fullDir, silent: false });
  child.on('error', err => console.error(`[ERROR] ${srv.name}:`, err));
  processes.push(child);
});

console.log('[INICIO] Frontend React Vite (3000)...');
const vite = spawn('cmd.exe', ['/c', 'npm', 'run', 'dev'], {
  cwd: path.join(baseDir, 'frontend'),
  stdio: 'inherit'
});
processes.push(vite);

// Abrir navegador automáticamente tras 3 segundos si se pasa --open
if (process.argv.includes('--open')) {
  setTimeout(() => {
    try {
      spawn('cmd.exe', ['/c', 'start', '', 'http://localhost:3000'], { detached: true, stdio: 'ignore' });
    } catch {}
  }, 3000);
}

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('\n[CIERRE] Deteniendo todos los microservicios y el Frontend...');
  processes.forEach(p => {
    try {
      if (process.platform === 'win32' && p.pid) {
        execSync(`taskkill /PID ${p.pid} /T /F`, { stdio: 'ignore' });
      } else {
        p.kill('SIGTERM');
      }
    } catch {}
  });
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('SIGHUP', shutdown);

console.log('\n[LISTO] Todos los servicios corren en esta unica ventana.');
console.log('        Cierra esta ventana o presiona Ctrl+C para detener TODO.\n');
