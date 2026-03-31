import type { AuthUser } from "@/types";

const AUTH_SESSION_KEY = "finance-app-auth-session";
const AUTH_ACCOUNTS_KEY = "finance-app-auth-accounts";

// Demo account used for quick manual testing and onboarding.
export const demoCredentials = {
  name: "Demo User",
  email: "demo@finance.app",
  password: "demo1234",
} as const;

type StoredAuthAccount = AuthUser & {
  password: string;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

// Wrap localStorage access so the helpers stay safe during SSR.
function readJSON<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  const rawValue = window.localStorage.getItem(key);
  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return fallback;
  }
}

// Persist values only in the browser session.
function writeJSON<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadAuthSession(): AuthUser | null {
  return readJSON<AuthUser | null>(AUTH_SESSION_KEY, null);
}

export function saveAuthSession(user: AuthUser) {
  writeJSON(AUTH_SESSION_KEY, user);
}

export function clearAuthSession() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(AUTH_SESSION_KEY);
}

// Stored accounts keep the password locally for this demo app only.
function loadAuthAccounts(): StoredAuthAccount[] {
  return readJSON<StoredAuthAccount[]>(AUTH_ACCOUNTS_KEY, []);
}

function saveAuthAccounts(accounts: StoredAuthAccount[]) {
  writeJSON(AUTH_ACCOUNTS_KEY, accounts);
}

export function authenticateUser(
  email: string,
  password: string,
): AuthUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  // Allow the built-in demo account without needing a stored registration.
  if (
    normalizedEmail === demoCredentials.email &&
    normalizedPassword === demoCredentials.password
  ) {
    return {
      name: demoCredentials.name,
      email: demoCredentials.email,
    };
  }

  const account = loadAuthAccounts().find(
    (entry) =>
      entry.email.trim().toLowerCase() === normalizedEmail &&
      entry.password === normalizedPassword,
  );

  if (!account) {
    return null;
  }

  return {
    name: account.name,
    email: account.email,
  };
}

export function registerUser(name: string, email: string, password: string) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  // Overwrite any prior account with the same email to keep the demo simple.
  const nextAccount: StoredAuthAccount = {
    name: normalizedName,
    email: normalizedEmail,
    password: normalizedPassword,
  };

  const existingAccounts = loadAuthAccounts().filter(
    (account) => account.email.trim().toLowerCase() !== normalizedEmail,
  );

  saveAuthAccounts([...existingAccounts, nextAccount]);

  return {
    name: normalizedName,
    email: normalizedEmail,
  };
}
