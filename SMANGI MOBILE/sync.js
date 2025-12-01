// GANTI DENGAN URL WEB APP ANDA DARI LANGKAH 1
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzr5jKD81dQu6ga9ODCohuwn21WWrrNpcaD9g-MA8sD1h9776O4Y2Ht4DLsfhrVz8AsUg/exec'; 

async function syncRegister(userPayload) {
    if(!navigator.onLine) return;
    fetch(APPS_SCRIPT_URL, {
        method: 'POST', mode: 'no-cors',
        body: JSON.stringify({ action: 'REGISTER', ...userPayload })
    });
}

async function processQueue() {
    if(!navigator.onLine) {
        document.getElementById('sync-bar')?.classList.add('hidden');
        return;
    }

    const queue = await db.getQueue();
    if(queue.length === 0) {
        document.getElementById('sync-bar')?.classList.add('hidden');
        return;
    }

    document.getElementById('sync-bar')?.classList.remove('hidden');
    document.getElementById('sync-text').innerText = `Mengirim ${queue.length} data...`;

    try {
        // Kirim batch
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST', mode: 'no-cors',
            body: JSON.stringify({ action: 'SYNC', payload: queue })
        });
        
        // Asumsi sukses (karena no-cors tidak return status), hapus queue
        for(let item of queue) {
            await db.deleteFromQueue(item.id);
        }
        
        document.getElementById('sync-text').innerText = "Sinkronisasi Selesai";
        setTimeout(() => document.getElementById('sync-bar')?.classList.add('hidden'), 2000);
        
    } catch(e) {
        console.error("Sync Failed", e);
    }
}

// Cek antrean setiap 10 detik atau saat online
window.addEventListener('online', processQueue);
setInterval(processQueue, 10000);