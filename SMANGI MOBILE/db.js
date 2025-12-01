const DB_NAME = 'SMAN1_DB';
const DB_VER = 1;

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VER);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            // Store User Profile
            if (!db.objectStoreNames.contains('user')) db.createObjectStore('user', { keyPath: 'id' });
            // Store Antrean Sync
            if (!db.objectStoreNames.contains('sync_queue')) db.createObjectStore('sync_queue', { keyPath: 'id', autoIncrement: true });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

const db = {
    async getUser() {
        const d = await openDB();
        return new Promise(r => d.transaction('user').objectStore('user').get('me').onsuccess = e => r(e.target.result));
    },
    async saveUser(data) {
        const d = await openDB();
        const tx = d.transaction('user', 'readwrite');
        tx.objectStore('user').put({ id: 'me', ...data });
        return new Promise(r => tx.oncomplete = r);
    },
    async addToQueue(data) {
        const d = await openDB();
        const tx = d.transaction('sync_queue', 'readwrite');
        tx.objectStore('sync_queue').add(data);
        return new Promise(r => tx.oncomplete = r);
    },
    async getQueue() {
        const d = await openDB();
        return new Promise(r => d.transaction('sync_queue').objectStore('sync_queue').getAll().onsuccess = e => r(e.target.result));
    },
    async deleteFromQueue(id) {
        const d = await openDB();
        const tx = d.transaction('sync_queue', 'readwrite');
        tx.objectStore('sync_queue').delete(id);
        return new Promise(r => tx.oncomplete = r);
    }
};