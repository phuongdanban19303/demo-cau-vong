// All writers for a shared localStorage document must acquire the same origin-wide lock.
// On HTTP LAN demos, Web Locks may be unavailable while IndexedDB still works.
let lockDatabase: Promise<IDBDatabase> | undefined;

function openLockDatabase(): Promise<IDBDatabase> {
  lockDatabase ??= new Promise((resolve, reject) => {
    const open = indexedDB.open('cau-vong-storage-locks', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('locks');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  return lockDatabase;
}

export function withStorageLock<T>(name: string, action: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(name, action);
  return openLockDatabase().then(
    (database) =>
      new Promise<T>((resolve, reject) => {
        const transaction = database.transaction('locks', 'readwrite');
        const request = transaction.objectStore('locks').get(name);
        let result: T;
        request.onsuccess = () => {
          try {
            result = action();
          } catch (error) {
            transaction.abort();
            reject(error);
          }
        };
        transaction.oncomplete = () => resolve(result);
        transaction.onabort = () => reject(transaction.error);
      })
  );
}
