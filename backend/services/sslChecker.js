const tls = require("tls");

exports.checkSSL = (url) => {
  return new Promise((resolve) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return resolve({ enabled: false, valid: false, error: "Invalid URL" });
    }

    if (parsed.protocol !== "https:") {
      return resolve({
        enabled: false,
        valid: false,
        error: "Target is not HTTPS",
      });
    }

    const hostname = parsed.hostname;
    const port = parsed.port ? Number(parsed.port) : 443;

    const socket = tls.connect(
      {
        host: hostname,
        port,
        servername: hostname,
        rejectUnauthorized: false,
      },
      () => {
        const cert = socket.getPeerCertificate();
        const validTo = cert.valid_to;
        const expired = validTo ? new Date(validTo) < new Date() : true;

        const protocol = socket.getProtocol ? socket.getProtocol() : null;
        const cipher = socket.getCipher ? socket.getCipher() : null;

        socket.end();

        resolve({
          enabled: true,
          valid: !expired,
          expires: validTo || null,
          subject: cert.subject || null,
          issuer: cert.issuer || null,
          protocol,
          cipher,
        });
      }
    );

    socket.setTimeout(12000, () => {
      socket.destroy();
      resolve({ enabled: true, valid: false, error: "TLS connection timeout" });
    });

    socket.on("error", (err) => {
      resolve({ enabled: true, valid: false, error: "SSL check failed: " + err.message });
    });
  });
};