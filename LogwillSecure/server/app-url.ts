/** Public origin for emails, WebAuthn, and redirects. Works on Replit, Cursor, or any host. */
export function getAppBaseUrl(): string {
  if (process.env.APP_BASE_URL) {
    return process.env.APP_BASE_URL.replace(/\/$/, "");
  }
  if (process.env.REPLIT_DEPLOYMENT === "1") {
    return "https://logwill.com";
  }
  const replitDomain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (replitDomain) {
    return `https://${replitDomain}`;
  }
  const port = process.env.PORT || "5000";
  return `http://localhost:${port}`;
}

export function getWebAuthnRpID(): string {
  if (process.env.WEBAUTHN_RP_ID) {
    return process.env.WEBAUTHN_RP_ID;
  }
  try {
    return new URL(getAppBaseUrl()).hostname;
  } catch {
    return "localhost";
  }
}
