/* PayForGPT Passive Read-Only PoW Hook (MAIN world, document_start)
 * Strictly read-only inspection of ChatGPT sentinel/chat-requirements JSON responses.
 * NEVER reads request headers, Authorization, cookies, tokens, Session JSON, or chat messages.
 */
(function () {
  "use strict";

  if (window.__pfgPowHookInstalled) return;
  window.__pfgPowHookInstalled = true;

  const originalFetch = window.fetch;
  if (typeof originalFetch !== "function") return;

  let latestSnapshot = null;

  function extractUrl(input) {
    try {
      if (typeof input === "string") return input;
      if (input && typeof input.url === "string") return input.url;
      if (input instanceof URL) return input.href;
    } catch {
      return "";
    }
    return "";
  }

  function isChatRequirementsUrl(url) {
    if (!url || typeof url !== "string") return false;
    return url.includes("sentinel/chat-requirements") || url.includes("chat-requirements");
  }

  function dispatchSnapshot(detail) {
    try {
      window.dispatchEvent(new CustomEvent("pfg-pow-update", { detail }));
    } catch {
      // Ignore dispatch failures in restricted contexts
    }
  }

  window.addEventListener("pfg-pow-request-latest", function () {
    if (latestSnapshot) {
      dispatchSnapshot(latestSnapshot);
    }
  });

  window.fetch = function pfgPassiveFetch(input, init) {
    const url = extractUrl(input);
    const shouldInspect = isChatRequirementsUrl(url);
    const fetchPromise = originalFetch.apply(this, arguments);

    if (shouldInspect && fetchPromise && typeof fetchPromise.then === "function") {
      fetchPromise
        .then(function (response) {
          if (!response || typeof response.clone !== "function") return;
          const cloned = response.clone();
          return cloned.json().then(function (data) {
            if (!data || typeof data !== "object") return;
            const pow = data.proofofwork && typeof data.proofofwork === "object" ? data.proofofwork : null;
            const turnstile = data.turnstile && typeof data.turnstile === "object" ? data.turnstile : null;
            const difficulty = pow && typeof pow.difficulty === "string" ? pow.difficulty.trim() : null;
            const required = Boolean(pow && pow.required);
            const persona = typeof data.persona === "string" ? data.persona.trim() : null;
            const turnstileRequired = Boolean(turnstile && turnstile.required);

            if (!difficulty && !pow && !turnstile && !persona) return;

            latestSnapshot = {
              difficulty,
              required,
              persona,
              turnstileRequired,
              updatedAt: Date.now(),
            };
            dispatchSnapshot(latestSnapshot);
          });
        })
        .catch(function () {
          // Completely passive: never surface or affect page fetch errors
        });
    }

    return fetchPromise;
  };
})();
