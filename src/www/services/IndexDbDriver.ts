import { TEth } from '@dequanto/models/TEth';
import { TTxReceipt } from '@dequanto/models/TTx';
import memd from 'memd';
import { ICacheEntry, ICacheEntryCollection } from 'memd/Cache';
import { IStore } from 'memd/persistence/IStore';
import type { ITransport } from 'memd/persistence/ITransport'

export class IndexDbDriver <T extends { id: string }> {



    constructor (
        private dbName: string,
        private storeName: string,
        private options?: {
            indexes?: Record<string, IDBIndexParameters | null>;
        }
    ) {

    }

    @memd.deco.memoize({ perInstance: true  })
    private initDB(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, 1);

            request.onupgradeneeded = () => {
                const db = request.result;
                if (db.objectStoreNames.contains(this.storeName) === false) {
                    const store = db.createObjectStore(this.storeName);
                    const indexes = this.options?.indexes;
                    if (indexes != null) {
                        for (const key in indexes) {
                            const opts = indexes[key];
                            store.createIndex(`${key}Idx`, `${key}`, opts);
                        }
                    }
                }
            };

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async fetch(id: string): Promise<T | null> {
        const db = await this.initDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readonly');
            const store = tx.objectStore(this.storeName);
            const request = store.get(id);

            request.onsuccess = () => {
                resolve(request.result ?? null);
            };
            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async upsert(id: string, data: T): Promise<void> {
        const db = await this.initDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite');
            const store = tx.objectStore(this.storeName);
            const request = store.put(data, id);

            request.onsuccess = () => {
                resolve();
            };
            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async delete(id: string): Promise<void> {
        const db = await this.initDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite');
            const store = tx.objectStore(this.storeName);
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve();
            };
            request.onerror = () => {
                reject(request.error);
            };
        });
    }
}


export class IndexedDbStore <T extends { id: string }> implements IStore {

    private db: IndexDbDriver<T>

    constructor (private storeName: string) {
        this.db = new IndexDbDriver('0xweb', storeName);
    }

    async getAsync?(key: string, ...args: any[]): Promise<ICacheEntry<T>> {
        try {
            let value = await this.db.fetch(key);
            return {
                value,
                timestamp: Date.now(),
            }
        } catch (error) {
            console.error(`IndexedDbStore.get/${this.storeName}/${key}`, error);
        }
    }
    async saveAsync?(key: string, entry: ICacheEntry<T>): Promise<void> {
        try {
            await this.db.upsert(key, entry.value);
        } catch (error) {
            console.error(`IndexedDbStore.save/${this.storeName}/${key}`, error);
        }
    }
    async clearAsync?(key: string): Promise<void> {

    }
}
