import "server-only";

const CONTEXT_TTL_MS = 5 * 60_000;

type InitialContextCache = {
  fetchedAt: number;
  value: Promise<string | null>;
};

let initialContextCache: InitialContextCache | undefined;

function getContextConfig() {
  const url = process.env.SANITY_CONTEXT_MCP_URL;
  const token = process.env.SANITY_ORGANIZATION_TOKEN;

  if (!url || !token) {
    throw new Error("Sanity Context MCP is not configured");
  }

  return { url, token };
}

async function fetchInitialContext(url: string, token: string) {
  const contextUrl = new URL(url);
  contextUrl.pathname = `${contextUrl.pathname.replace(/\/$/, "")}/initial-context`;

  const response = await fetch(contextUrl, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Sanity Context initial context request failed: ${response.status}`);
  }

  return response.text();
}

export function getSanityContextInitialContext() {
  const { url, token } = getContextConfig();

  if (
    !initialContextCache ||
    Date.now() - initialContextCache.fetchedAt > CONTEXT_TTL_MS
  ) {
    const value = fetchInitialContext(url, token).catch((error) => {
      console.error("Unable to load Sanity Context initial context", error);
      return null;
    });
    initialContextCache = { fetchedAt: Date.now(), value };
  }

  return initialContextCache.value;
}
