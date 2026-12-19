export const INITIAL_TTL_MS = 1_800_000;
export const EXTENSION_MS = 86_400_000;

export function createLifetime(nowMs) {
  return Object.freeze({
    createdAt: nowMs,
    expiresAt: nowMs + INITIAL_TTL_MS,
    extended: false,
  });
}

export function isExpired(lifetime, nowMs) {
  return nowMs >= lifetime.expiresAt;
}

export function extendLifetime(lifetime, nowMs) {
  if (isExpired(lifetime, nowMs)) {
    return { error: Object.freeze({ code: 'expired' }) };
  }
  if (lifetime.extended) {
    return { error: Object.freeze({ code: 'already_extended' }) };
  }
  return {
    lifetime: Object.freeze({
      ...lifetime,
      expiresAt: lifetime.expiresAt + EXTENSION_MS,
      extended: true,
    }),
  };
}
