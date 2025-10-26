// Deklarasi library dan elemen DOM
const jsmediatags = window.jsmediatags;
const song = document.getElementById('song');
const fileInput = document.getElementById('file-input');
const lyricsDiv = document.getElementById('lyrics');
const albumArtImg = document.getElementById('album-art');
const infoTitle = document.getElementById('info-title');
const infoArtist = document.getElementById('info-artist');
const infoAlbum = document.getElementById('info-album');
const infoYear = document.getElementById('info-year');

// Variabel global untuk menyimpan data lirik saat ini
let currentLyricsData = [];

// --- FUNGSI PARSER LRC YANG DISEMPURNAKAN ---
function parseLrc(lrcText) {
    const lyricsArray = [];
    // Regex yang lebih kuat: [\s\S] cocok dengan SEMUA karakter, termasuk baris baru.
    const lrcRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]([\s\S]*?)(?=\[\d{2}:\d{2}|\n\[\d{2}:\d{2}|$)/g;

    // Bersihkan teks dari kemungkinan karakter aneh (carriage return)
    const cleanText = lrcText.replace(/\r/g, "");

    let match;
    while ((match = lrcRegex.exec(cleanText)) !== null) {
        const minutes = parseInt(match[1], 10);
        const seconds = parseInt(match[2], 10);
        const line = match[4].trim(); // Hapus spasi/baris baru di awal/akhir lirik

        // Konversi waktu ke total detik
        // Milidetik tidak terlalu krusial, jadi kita sederhanakan
        const time = minutes * 60 + seconds;

        if (line !== "") {
            lyricsArray.push({ time, line });
        }
    }
    console.log("Parsing complete. Found lines:", lyricsArray.length);
    return lyricsArray;
}

// Event listener utama saat pengguna memilih file
fileInput.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (!file) return;

    // 1. Siapkan player
    const fileURL = URL.createObjectURL(file);
    song.src = fileURL;
    song.load();
    
    // 2. Tampilkan info dasar dan reset lirik
    updateSongInfo({}, file.name);
    lyricsDiv.innerHTML = '<p>Loading lyrics from file...</p>';
    currentLyricsData = [];

    // 3. Baca metadata
    jsmediatags.read(file, {
        onSuccess: function(tag) {
            console.log("SUCCESS: Metadata has been read!", tag);
            updateSongInfo(tag.tags, file.name);

            // Logika baru untuk membaca lirik
            if (tag.tags.lyrics) {
                const embeddedLyricsText = tag.tags.lyrics.lyrics;
                
                // --- KODE DEBUGGING PENTING ---
                console.log("--- RAW LYRICS TEXT FROM METADATA ---");
                console.log(embeddedLyricsText);
                console.log("-------------------------------------");

                currentLyricsData = parseLrc(embeddedLyricsText);
                
                if (currentLyricsData.length > 0) {
                    console.log("LRC parsing successful!");
                    populateLyrics();
                } else {
                    lyricsDiv.innerHTML = '<p>No synchronized lyrics found in file.</p>';
                }
            } else {
                lyricsDiv.innerHTML = '<p>No lyrics embedded in this file.</p>';
            }
        },
        onError: function(error) {
            console.error("ERROR: Could not read metadata.", error);
            lyricsDiv.innerHTML = '<p>Could not read file metadata.</p>';
        }
    });
});


// ... Sisa kode tidak ada perubahan, tapi saya sertakan lagi agar lengkap ...
function updateSongInfo(tags, defaultTitle) { infoTitle.textContent = tags.title || defaultTitle; infoArtist.textContent = tags.artist || 'Unknown Artist'; infoAlbum.textContent = tags.album || 'Unknown Album'; infoYear.textContent = tags.year || '-'; if (tags.picture) { const { data, format } = tags.picture; let base64String = ""; for (let i = 0; i < data.length; i++) { base64String += String.fromCharCode(data[i]); } albumArtImg.src = `data:${format};base64,${window.btoa(base64String)}`; } else { albumArtImg.src = 'placeholder.png'; } }
function populateLyrics() { lyricsDiv.innerHTML = ''; currentLyricsData.forEach(item => { const p = document.createElement('p'); p.textContent = item.line; lyricsDiv.appendChild(p); }); }
function getRandomColor() { const r = Math.floor(Math.random() * 256); const g = Math.floor(Math.random() * 256); const b = Math.floor(Math.random() * 256); return `rgb(${r}, ${g}, ${b})`; }
let lastActiveIndex = -1;
song.addEventListener('timeupdate', () => { const currentTime = song.currentTime; let currentLineIndex = -1; for (let i = 0; i < currentLyricsData.length; i++) { if (currentTime >= currentLyricsData[i].time) { currentLineIndex = i; } else { break; } } if (currentLineIndex !== lastActiveIndex) { const allLines = lyricsDiv.querySelectorAll('p'); if (lastActiveIndex > -1 && allLines[lastActiveIndex]) { allLines[lastActiveIndex].classList.remove('active'); allLines[lastActiveIndex].innerHTML = currentLyricsData[lastActiveIndex].line; } if (currentLineIndex > -1 && allLines[currentLineIndex]) { const activeLine = allLines[currentLineIndex]; activeLine.classList.add('active'); const words = currentLyricsData[currentLineIndex].line.split(' '); let coloredHtml = ''; words.forEach(word => { const color = getRandomColor(); const delay = Math.random() * 2; coloredHtml += `<span style="color:${color}; animation-delay:${delay}s;">${word} </span>`; }); activeLine.innerHTML = coloredHtml; activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' }); } lastActiveIndex = currentLineIndex; } });