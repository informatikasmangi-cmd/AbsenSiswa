// Konfigurasi Logo SVG (Base64) - Dibuat presisi sesuai request
const LOGO_SVG = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBmaWxsPSIjMDM5YmU1IiBkPSJNMjU2IDEwTDIwIDkwdjE1MmMwIDE1MCAxMDYgMjg1IDIzNiAzMjAgMTMwLTM1IDIzNi0xNzAgMjM2LTMyMFY5MEwyNTYgMTB6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTI1NiA1MEw2MCAxMTZ2MTI2YzAgMTEwIDg1IDIxNSAxOTYgMjQ1IDExMS0zMCAxOTYtMTM1IDE5Ni0yNDVWMTE2TDI1NiA1MHoiIG9wYWNpdHk9IjAuMiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xNjAgMzAwaDE5MnY0MEgxNjB6Ii8+PHBhdGggZmlsbD0iI2QzMmYyZiIgZD0iTTI1NiAxMzBsLTEwIDMwaC0zMGwyMCAyMC0xMCAzMCAzMC0yMCAzMCAyMC0xMC0zMCAyMC0yMGgtMzB6Ii8+PHRleHQgeD0iMjU2IiB5PSI0MjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZvbnQtc2l6ZT0iMjgiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5TTUEgTkVHRVJJIDEgU0FSSVdBTkdJPC90ZXh0Pjwvc3ZnPg==`;

const SCHOOL_LOC = { lat: -7.31593036957374, lng: 108.07217366499334 };
const MAX_RADIUS = 100;

// Register Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .then(() => console.log('SW Registered'));
}

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logo-img').src = LOGO_SVG;
    
    // Check Login
    const user = await db.getUser();
    if (!user) window.location.href = 'register.html';
    else {
        document.getElementById('u-name').innerText = user.name;
        document.getElementById('u-class').innerText = user.kelas.replace('_', ' ');
    }

    // Jam Realtime
    setInterval(() => {
        const now = new Date();
        document.getElementById('clock-now').innerText = now.toLocaleTimeString('id-ID');
        document.getElementById('date-now').innerText = now.toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric'});
    }, 1000);

    // GPS Watcher
    if (navigator.geolocation) {
        navigator.geolocation.watchPosition(pos => {
            const dist = haversine(SCHOOL_LOC.lat, SCHOOL_LOC.lng, pos.coords.latitude, pos.coords.longitude);
            const el = document.getElementById('gps-status');
            el.innerText = `Jarak realtime : ${Math.round(dist)} Meter`;
            el.style.color = dist <= MAX_RADIUS ? '#28a745' : '#dc3545';
            
            // Simpan lokasi terkini di session
            sessionStorage.setItem('LAST_LOC', JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude, dist: dist }));
        }, err => console.log(err), { enableHighAccuracy: true });
    }
});

function goAbsen(type) {
    const loc = JSON.parse(sessionStorage.getItem('LAST_LOC'));
    if (!loc) return alert("Menunggu sinyal GPS...");
    if (loc.dist > MAX_RADIUS) return alert(`Diluar radius! Jarak: ${Math.round(loc.dist)}m`);
    window.location.href = `attendance.html?type=${type}`;
}

function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371e3; 
    const p1 = lat1 * Math.PI/180, p2 = lat2 * Math.PI/180;
    const dp = (lat2-lat1) * Math.PI/180, dl = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(dp/2) * Math.sin(dp/2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl/2) * Math.sin(dl/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}