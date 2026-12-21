import { VERSION } from "./version.js";

export const STORE_HILO = "hilo";
export const STORE_STATIONS = "stations";
export const STORE_STATES = "states";

const STORES = [
  { name: STORE_HILO },
  {
    name: STORE_STATIONS,
    keyPath: "id",
    indexes: [
      { name: "latitude", keyPath: "lat" },
      { name: "state", keyPath: ["state", "lat"] },
    ],
  },
  { name: STORE_STATES, keyPath: "state" },
];

/**
 * @template A
 * @template B
 * @callback FnEntryFactory
 * @param {A} data
 * @returns B
 */

export class DB {
  /** @type {DB|undefined} */
  static #instance;

  #db;

  /**
   * @param {IDBDatabase} db
   */
  constructor(db) {
    this.#db = db;
  }

  /**
   * @template T
   * @param {string} store
   * @param {string} key
   * @returns {Promise<T|undefined>}
   */
  async get(store, key) {
    const transaction = this.#db.transaction(store);
    const objectStore = transaction.objectStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.get(key);
      request.onerror = (event) => {
        reject(event);
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
    });
  }

  /**
   * @param {string} store
   * @returns {Promise<number>}
   */
  async getCount(store) {
    const transaction = this.#db.transaction(store);
    const objectStore = transaction.objectStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.count();
      request.onerror = (event) => {
        reject(event);
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
    });
  }

  /**
   * @template A
   * @template T
   * @param {string} store
   * @param {FnEntryFactory<A,T>} fn
   * @returns {Promise<T[]>}
   */
  async getEntries(store, fn) {
    const transaction = this.#db.transaction(store);
    const objectStore = transaction.objectStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.getAll();
      request.onerror = (event) => {
        reject(event);
      };
      request.onsuccess = () => {
        resolve(request.result.map((e) => fn(e)));
      };
    });
  }

  /**
   * @template A
   * @template T
   * @param {string} store
   * @param {FnEntryFactory<A,T>} fn
   * @param {string} indexName
   * @param {IDBKeyRange} bounds
   * @returns {Promise<T[]>}
   */
  async getIndexedEntries(store, fn, indexName, bounds) {
    const transaction = this.#db.transaction(store);
    const objectStore = transaction.objectStore(store);
    const index = objectStore.index(indexName);
    return new Promise((resolve, reject) => {
      const request = index.getAll(bounds);
      request.onerror = (event) => {
        reject(event);
      };
      request.onsuccess = () => {
        resolve(request.result.map((e) => fn(e)));
      };
    });
  }

  /**
   * @returns {Promise<DB>}
   */
  static async getInstance() {
    if (this.#instance === undefined) {
      const idb = await this.#init();
      this.#instance = new DB(idb);
    }
    return this.#instance;
  }

  /**
   * @param {number|string|(number|string)[]} min
   * @param {number|string|(number|string)[]} max
   * @returns {IDBKeyRange}
   */
  static getKeyRange(min, max) {
    return IDBKeyRange.bound(min, max);
  }

  /**
   * @template T
   * @param {string} store
   * @param {string} [key]
   * @param {T} data
   */
  async put(store, data, key) {
    const transaction = this.#db.transaction(store, "readwrite");
    const objectStore = transaction.objectStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.put(data, key);
      request.onerror = (event) => {
        reject(event);
      };
      request.onsuccess = (event) => {
        resolve(event);
      };
    });
  }

  /**
   * @template T
   * @param {string} store
   * @param {T[]} entries
   */
  async putList(store, entries) {
    const transaction = this.#db.transaction(store, "readwrite");
    const objectStore = transaction.objectStore(store);
    const puts = entries.map(
      (e) =>
        new Promise((resolve, reject) => {
          const request = objectStore.put(e);
          request.onerror = (event) => {
            reject(event);
          };
          request.onsuccess = (event) => {
            resolve(event);
          };
        }),
    );
    return Promise.all(puts);
  }

  // Local Methods

  static async #init() {
    return new Promise((resolve, reject) => {
      const request = window.indexedDB.open("tides", VERSION);
      request.onerror = (event) => {
        console.error(event);
        reject(event);
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onupgradeneeded = () => {
        for (const storeInfo of STORES) {
          try {
            request.result.deleteObjectStore(storeInfo.name);
          } catch (error) {
            if (
              !(error instanceof DOMException) ||
              error.name !== "NotFoundError"
            ) {
              throw error;
            }
          }
          const store = request.result.createObjectStore(
            storeInfo.name,
            storeInfo.keyPath ? { keyPath: storeInfo.keyPath } : undefined,
          );
          for (const index of storeInfo.indexes ?? []) {
            store.createIndex(index.name, index.keyPath);
          }
        }
      };
    });
  }
}
