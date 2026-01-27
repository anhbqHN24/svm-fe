export const SESSION_KEY = "svm_session_id";

export const getSessionId = (): string => {
  // 1. Safety check for Server-Side Rendering (Next.js)
  if (typeof window === "undefined") return "";

  // 2. Try to get existing ID
  let sessionId = localStorage.getItem(SESSION_KEY);

  // 3. If none exists, generate a new one
  if (!sessionId) {
    // Fallback for older browsers if randomUUID is missing
    sessionId =
      typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2) + Date.now().toString(36);

    localStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
};
