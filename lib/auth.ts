import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Unsubscribe,
  type User,
} from "firebase/auth";

import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import type { AuthUser } from "@/types";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getFallbackName(email: string) {
  return normalizeEmail(email).split("@")[0] || "User";
}

function mapFirebaseUser(user: User): AuthUser {
  return {
    uid: user.uid,
    name: user.displayName?.trim() || getFallbackName(user.email ?? ""),
    email: user.email ?? "",
  };
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  const auth = getFirebaseAuth();
  const normalizedName = name.trim();
  const normalizedEmail = normalizeEmail(email);

  const credential = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    password,
  );

  await updateProfile(credential.user, {
    displayName: normalizedName,
  });

  return {
    uid: credential.user.uid,
    name: normalizedName,
    email: credential.user.email ?? normalizedEmail,
  };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<AuthUser> {
  const auth = getFirebaseAuth();
  const credential = await signInWithEmailAndPassword(
    auth,
    normalizeEmail(email),
    password,
  );

  return mapFirebaseUser(credential.user);
}

export async function logoutUser() {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function onAuthChange(
  callback: (user: AuthUser | null) => void,
): Unsubscribe {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }

  const auth = getFirebaseAuth();

  return onAuthStateChanged(auth, (user) => {
    callback(user ? mapFirebaseUser(user) : null);
  });
}
