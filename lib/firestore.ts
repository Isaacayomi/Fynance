import { getFirestoreDb } from "@/lib/firebase";
import type { Bill, Budget, Pot, Transaction } from "@/types";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";

type TimestampLike = Timestamp | null | undefined;

type FirestoreMeta = {
  createdAt?: TimestampLike;
};

type FirestoreTransaction = Transaction & FirestoreMeta;
type FirestoreBill = Bill & FirestoreMeta;
type FirestoreBudget = Budget & FirestoreMeta & { id: string };
type FirestorePot = Pot & FirestoreMeta & { id: string };

function requireUserId(userId: string) {
  const trimmedUserId = userId.trim();
  if (!trimmedUserId) {
    throw new Error("A Firebase user ID is required for Firestore access.");
  }

  return trimmedUserId;
}

function createDocumentId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function userCollection(userId: string, name: string) {
  return collection(getFirestoreDb(), "users", requireUserId(userId), name);
}

function getMillis(value: TimestampLike) {
  return value ? value.toMillis() : 0;
}

function mapTransaction(id: string, data: FirestoreTransaction): Transaction {
  return {
    id,
    name: data.name,
    category: data.category,
    date: data.date,
    amount: data.amount,
    isPositive: data.isPositive,
  };
}

function mapBill(id: string, data: FirestoreBill): Bill {
  const numericId = Number.isNaN(Number(data.id))
    ? Number(id)
    : Number(data.id);
  const status =
    data.status === "paid" || data.status === "upcoming" ? data.status : "due";

  return {
    id: Number.isNaN(numericId) ? Date.now() : numericId,
    name: data.name,
    date: data.date,
    amount: data.amount,
    status,
  };
}

function mapBudget(id: string, data: Budget): FirestoreBudget {
  return {
    id,
    name: data.name,
    value: data.value,
    maximum: data.maximum,
    color: data.color,
  };
}

function mapPot(id: string, data: Pot): FirestorePot {
  return {
    id,
    title: data.title,
    saved: data.saved,
    target: data.target,
    color: data.color,
  };
}

// Transactions
export async function getTransactions(userId: string) {
  const snapshot = await getDocs(
    query(userCollection(userId, "transactions"), orderBy("createdAt", "desc")),
  );

  return snapshot.docs.map((entry) =>
    mapTransaction(entry.id, entry.data() as FirestoreTransaction),
  );
}

export async function addTransaction(
  userId: string,
  transaction: Omit<Transaction, "id">,
) {
  const id = createDocumentId();

  await setDoc(doc(userCollection(userId, "transactions"), id), {
    ...transaction,
    id,
    createdAt: Timestamp.now(),
  });

  return {
    ...transaction,
    id,
  };
}

export async function updateTransaction(
  userId: string,
  transactionId: string,
  updates: Partial<Omit<Transaction, "id">>,
) {
  await updateDoc(doc(userCollection(userId, "transactions"), transactionId), {
    ...updates,
  });
}

export async function deleteTransaction(userId: string, transactionId: string) {
  await deleteDoc(doc(userCollection(userId, "transactions"), transactionId));
}

// Budgets
export async function getBudgets(userId: string) {
  const snapshot = await getDocs(
    query(userCollection(userId, "budgets"), orderBy("createdAt", "desc")),
  );

  return snapshot.docs.map((entry) =>
    mapBudget(entry.id, entry.data() as Budget),
  );
}

export async function addBudget(userId: string, budget: Budget) {
  const id = createDocumentId();

  await setDoc(doc(userCollection(userId, "budgets"), id), {
    ...budget,
    id,
    createdAt: Timestamp.now(),
  });

  return mapBudget(id, budget);
}

export async function updateBudget(
  userId: string,
  budgetId: string,
  updates: Partial<Budget>,
) {
  await updateDoc(doc(userCollection(userId, "budgets"), budgetId), {
    ...updates,
  });
}

export async function deleteBudget(userId: string, budgetId: string) {
  await deleteDoc(doc(userCollection(userId, "budgets"), budgetId));
}

// Pots
export async function getPots(userId: string) {
  const snapshot = await getDocs(
    query(userCollection(userId, "pots"), orderBy("createdAt", "desc")),
  );

  return snapshot.docs.map((entry) => mapPot(entry.id, entry.data() as Pot));
}

export async function addPot(userId: string, pot: Pot) {
  const id = createDocumentId();

  await setDoc(doc(userCollection(userId, "pots"), id), {
    ...pot,
    id,
    createdAt: Timestamp.now(),
  });

  return mapPot(id, pot);
}

export async function updatePot(
  userId: string,
  potId: string,
  updates: Partial<Pot>,
) {
  await updateDoc(doc(userCollection(userId, "pots"), potId), {
    ...updates,
  });
}

export async function deletePot(userId: string, potId: string) {
  await deleteDoc(doc(userCollection(userId, "pots"), potId));
}

// Recurring bills
export async function getBills(userId: string) {
  const snapshot = await getDocs(
    query(userCollection(userId, "bills"), orderBy("id", "desc")),
  );

  return snapshot.docs.map((entry) =>
    mapBill(entry.id, entry.data() as FirestoreBill),
  );
}

export async function addBill(
  userId: string,
  bill: Omit<Bill, "id"> & Partial<Pick<Bill, "id">>,
) {
  const id = bill.id ?? Date.now();

  await setDoc(doc(userCollection(userId, "bills"), String(id)), {
    ...bill,
    id,
    createdAt: Timestamp.now(),
  });

  return {
    ...bill,
    id,
  };
}

export async function updateBill(
  userId: string,
  billId: number,
  updates: Partial<Omit<Bill, "id">>,
) {
  await updateDoc(doc(userCollection(userId, "bills"), String(billId)), {
    ...updates,
  });
}

export async function deleteBill(userId: string, billId: number) {
  await deleteDoc(doc(userCollection(userId, "bills"), String(billId)));
}

export function sortByCreatedAtDesc<T extends FirestoreMeta>(
  left: T,
  right: T,
) {
  return getMillis(right.createdAt) - getMillis(left.createdAt);
}

export function subscribeToTransactions(
  userId: string,
  callback: (transactions: Transaction[]) => void,
): Unsubscribe {
  return onSnapshot(
    query(userCollection(userId, "transactions"), orderBy("createdAt", "desc")),
    (snapshot) => {
      callback(
        snapshot.docs.map((entry) =>
          mapTransaction(entry.id, entry.data() as FirestoreTransaction),
        ),
      );
    },
    (error) => {
      console.error("Failed to subscribe to transactions:", error);
    },
  );
}

export function subscribeToBudgets(
  userId: string,
  callback: (budgets: Budget[]) => void,
): Unsubscribe {
  return onSnapshot(
    query(userCollection(userId, "budgets"), orderBy("createdAt", "desc")),
    (snapshot) => {
      callback(
        snapshot.docs.map((entry) =>
          mapBudget(entry.id, entry.data() as Budget),
        ),
      );
    },
    (error) => {
      console.error("Failed to subscribe to budgets:", error);
    },
  );
}

export function subscribeToPots(
  userId: string,
  callback: (pots: Pot[]) => void,
): Unsubscribe {
  return onSnapshot(
    query(userCollection(userId, "pots"), orderBy("createdAt", "desc")),
    (snapshot) => {
      callback(snapshot.docs.map((entry) => mapPot(entry.id, entry.data() as Pot)));
    },
    (error) => {
      console.error("Failed to subscribe to pots:", error);
    },
  );
}

export function subscribeToBills(
  userId: string,
  callback: (bills: Bill[]) => void,
): Unsubscribe {
  return onSnapshot(
    query(userCollection(userId, "bills"), orderBy("id", "desc")),
    (snapshot) => {
      callback(
        snapshot.docs.map((entry) =>
          mapBill(entry.id, entry.data() as FirestoreBill),
        ),
      );
    },
    (error) => {
      console.error("Failed to subscribe to bills:", error);
    },
  );
}
