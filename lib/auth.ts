"use client";

/**
 * Local demo auth only: accounts live in this browser's localStorage and the
 * password is stored as a salted SHA-256 hash, never plain text. This is NOT
 * server security — real backend auth (hashed server-side, sessions, sync)
 * is roadmap. It exists so the app has a proper account flow for the demo.
 */

export type Session = { username: string; demo: boolean };

type StoredUser = { username: string; salt: string; hash: string; createdAt: string };

const USERS_KEY = "deewar-users";
const SESSION_KEY = "deewar-session";

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function hashPassword(salt: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function newSalt(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function currentSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed && typeof parsed.username === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function setSession(session: Session | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("deewar-session"));
}

export async function signUp(username: string, password: string): Promise<Session> {
  const name = username.trim().toLowerCase();
  if (name.length < 3) throw new Error("Username kam se kam 3 akshar ka rakho.");
  if (password.length < 6) throw new Error("Password kam se kam 6 akshar ka rakho.");
  const users = readUsers();
  if (users.some((u) => u.username === name))
    throw new Error("Ye username pehle se hai. Login karo, ya dusra naam chuno.");
  const salt = newSalt();
  const user: StoredUser = {
    username: name,
    salt,
    hash: await hashPassword(salt, password),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  const session = { username: name, demo: false };
  setSession(session);
  return session;
}

export async function logIn(username: string, password: string): Promise<Session> {
  const name = username.trim().toLowerCase();
  const user = readUsers().find((u) => u.username === name);
  if (!user || (await hashPassword(user.salt, password)) !== user.hash)
    throw new Error("Username ya password galat hai.");
  const session = { username: name, demo: false };
  setSession(session);
  return session;
}

/** Judges/strangers: full demo home, no account needed. Clearly labelled. */
export function enterDemo(): Session {
  const session = { username: "demo", demo: true };
  setSession(session);
  return session;
}

export function logOut() {
  setSession(null);
}
