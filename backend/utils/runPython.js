const { spawn } = require("child_process");

function runPython(scriptPath, args = [], { timeoutMs = 20000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn("python", [scriptPath, ...args], {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`Python script timeout after ${timeoutMs}ms`));
    }, timeoutMs);

    child.stdout.on("data", (d) => (stdout += d.toString("utf-8")));
    child.stderr.on("data", (d) => (stderr += d.toString("utf-8")));

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(new Error(`Python exited with code ${code}: ${stderr || stdout}`));
      }
      resolve({ stdout, stderr });
    });
  });
}

module.exports = { runPython };