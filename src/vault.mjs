// Adapted from the ThreadVault OSS IndexedDB repository.
const DB_NAME = "threadvault-public-demo-v1";
const STORE = "conversations";

function openVault() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readAll() {
  const db = await openVault();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally { db.close(); }
}

async function mutate(change) {
  const db = await openVault();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error("The local change was interrupted."));
      tx.onerror = () => reject(tx.error);
      change(tx.objectStore(STORE));
    });
  } finally { db.close(); }
}
export const saveRecords = records => mutate(store => { for (const record of records) store.put(record); });
export const clearVault = () => mutate(store => store.clear());
