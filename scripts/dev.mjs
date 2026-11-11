import net from "node:net";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function getRequestedPort() {
  const portFlag = args.findIndex((arg) => arg === "-p" || arg === "--port");
  if (portFlag !== -1) {
    const value = args[portFlag + 1];
    const parsed = Number.parseInt(value, 10);
    if (Number.isInteger(parsed)) return parsed;
  }

  const equalsPort = args.find((arg) => arg.startsWith("--port="));
  if (equalsPort) {
    const parsed = Number.parseInt(equalsPort.slice("--port=".length), 10);
    if (Number.isInteger(parsed)) return parsed;
  }

  const envPort = Number.parseInt(process.env.PORT ?? "", 10);
  return Number.isInteger(envPort) ? envPort : 3000;
}

function canListen(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
}

async function findAvailablePort(startPort) {
  for (let port = startPort; port < startPort + 100; port += 1) {
    if (await canListen(port)) return port;
  }
  throw new Error(`No available port found after ${startPort}`);
}

const requestedPort = getRequestedPort();
const port = await findAvailablePort(requestedPort);

if (port !== requestedPort) {
  console.log(`Port ${requestedPort} is in use; starting on port ${port}.`);
}

process.env.NEXT_DIST_DIR = `.next-dev-${port}`;

const forwardedArgs = args.filter((arg, index) => {
  if (arg === "-p" || arg === "--port") return false;
  if (index > 0 && (args[index - 1] === "-p" || args[index - 1] === "--port")) return false;
  return !arg.startsWith("--port=");
});

const nextCli = path.join(projectDir, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextCli, "dev", "-p", String(port), ...forwardedArgs], {
  cwd: projectDir,
  env: process.env,
  stdio: "inherit",
});

child.once("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
