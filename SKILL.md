---
name: kaito-video-skill
description: Remotion video-as-code + AI image skill for vertical short videos — a proven production playbook with starter kit, presenter, and narration tools. Renders locally, no VPS needed.
version: 1.3.2
---

# KAITO Video Skill — Remotion video-as-code + gambar AI

Skill buat agent yang bikin video vertikal gaya KAITO: edukasi hacking toxic
(Putra) dan konten isekai santai (keluarga di kereta kuda). Dijalankan di
**Linux lokal / WSL laptop — tanpa VPS, tanpa server**. Render lokal.

Repo ini berisi: skill-nya (`SKILL.md`), identitas visual KAITO (`assets/`),
file starter yang bisa langsung dipakai (`starter/`), dan tool bantu
(`tools/`).

---

## 1. Setup (sekali saja)

- **Node.js 20+ (disarankan 24)** + npm. Cek: `node -v && npm -v`.
- **ffmpeg + ffprobe sistem** (`ffmpeg -version`, `ffprobe -version`) —
  WAJIB di PATH. Remotion membundel Chrome headless dan ffmpeg-nya sendiri
  untuk render, tapi langkah-langkah skill ini (ukur jeda dengan
  `silencedetect`, pad audio, verifikasi hasil) memakai ffmpeg/ffprobe
  sistem. Kalau `npx remotion` mengeluh soal ffmpeg, instal dulu ffmpeg
  sistem, jangan mengutak-atik bundel Remotion.
- **Font sistem** — Remotion memakai font sistem untuk merender teks. Di
  Linux/WSL yang masih polos, instal dulu supaya teks tidak jatuh ke
  fallback jelek atau kotak kosong:
  `sudo apt install fonts-liberation fonts-noto-core fonts-dejavu-core`
  (setelah itu tutup-buka terminal/WSL). Simbol aman di skill ini
  (✓ ✕ → ≠ ⚠ ★ ● ↓) ditanggung font DejaVu/Liberation; kalau sebuah
  simbol tetap jadi kotak, ganti dengan inline SVG, jangan ganti font
  per komponen.
- **Python 3 + faster-whisper** (buat transkripsi narasi, WAJIB sebelum
  motong audio — lihat §3): `python3 -m venv .venv &&
  .venv/bin/pip install faster-whisper numpy Pillow`. Model `tiny` cukup
  untuk mapping kata; kalau ada kata yang meragukan, cek ulang dengan
  model `small` tanpa prompt. Di Ubuntu/Debian, `pip install` langsung
  diblokir PEP 668 — pakai virtualenv seperti di atas, jangan
  `--break-system-packages`.
- **Narasi — `tools/narrate.py`** (lihat §2). Tiga mesin: `edge` (gratis,
  tanpa key; butuh internet langsung ke speech.platform.bing.com),
  `gtts` (gratis, tanpa key; paling gampang jalan di mana saja),
  `elevenlabs` (suara Putra asli; butuh `ELEVENLABS_API_KEY`).
- **Cocok buat agent apa** — teruji di **Gemini CLI** (Flash 3.8, WSL,
  27 Nov 2026) — pendahulu Antigravity CLI. Google mengganti Gemini CLI
  dengan **Antigravity CLI (`agy`)** untuk akun personal sejak 18 Jun 2026
  (Gemini CLI tinggal untuk enterprise / API key berbayar); `agy` menjaga
  kompatibilitas Agent Skills, jadi skill ini kebawa apa adanya — tapi uji
  ulang di `agy` tetap perlu sebelum jual. Dirancang untuk agent coding
  apa pun yang bisa baca file dan jalanin perintah: Antigravity CLI,
  Claude Code, Codex CLI, Muse AI. Yang penting kemampuan agent-nya, bukan
  nama model di dalamnya — model boleh beda selama agent-nya bisa ngikutin
  instruksi panjang dan jalanin Node/Python/ffmpeg.
- **Project Remotion**: `npx create-video@latest` lalu
  `npm i remotion @remotion/cli @remotion/media-utils`, atau clone project
  lama dan `npm ci`. Copy file dari `starter/src/` ke `src/` project dan
  `assets/*.png` ke `public/`.
- **Chrome headless** diunduh otomatis oleh Remotion saat render pertama.
- Jangan beli lisensi apa pun. Remotion gratis untuk tim ≤3 orang.
- Jangan pernah taruh API key / token / password di repo atau di file skill.

## 2. Narasi dulu, video belakangan

- Tulis naskah dulu, generate narasi dulu, simpan file audio-nya. Video
  dibangun mengikuti audio — bukan sebaliknya.
- **Cara generate narasi: `tools/narrate.py`** (baca header file-nya).
  Tiga mesin, pilih sesuai situasi:
  - `gtts` — gratis, tanpa key, paling gampang jalan di mana saja
    (termasuk di balik proxy). Suara robotik tapi jelas; cocok buat
    ngetes pipeline audio dan draf video.
  - `edge` — gratis, tanpa key, suara lebih natural (ArdiNeural pria /
    GadisNeural wanita). Butuh internet langsung ke
    speech.platform.bing.com; gagal di balik proxy yang memblokir host itu.
  - `elevenlabs` — suara Putra asli (toxic doctor) untuk video beneran.
    Butuh `ELEVENLABS_API_KEY` sebagai environment variable — jangan
    pernah tempel key di chat atau di file.
  **Tidak ada mesin yang wajib** — pembeli tidak butuh API key sama sekali
  kalau memakai `gtts`/`edge`. Kalau membeli skill ini lewat Agensi,
  Agensi tools juga bisa menggantikan key sendiri (lihat Agensi.io/tools).
  Contoh: `python3 tools/narrate.py --text-file naskah.txt --out
  public/narasi-test.mp3 --engine gtts` lalu pad ke detik bulat (di bawah).
- **Voice edukasi hacking: Putra** — ElevenLabs `eleven_v4`,
  voice_id `RWiGLY9uXI70QL540WNd`. Putra adalah public library voice, jadi
  bisa dipakai dari akun ElevenLabs gratis mana pun. Free tier: 10.000
  credits/bulan. Selalu estimasi dulu (`estimate_only`), generate dengan
  `generations_count: 1` (default 2 = biaya dobel). Kalau generate gagal
  karena "free generations are busy", tidak ada biaya — tunggu sebentar lalu
  retry. **Jangan pernah generate ulang hanya untuk retry** — itu kena
  charge dua kali.
- Pad audio ke detik bulat dengan `ffmpeg -af apad -t <detik>`. Jangan pernah
  time-stretch (`atempo`) — suara jadi aneh.

## 3. Ukur narasi SEBELUM menentukan timing (aturan paling penting)

- Ukur jeda hening asli dengan `ffmpeg silencedetect` (noise −45dB, min
  0.25 dtk). Scene boundary ditaruh di jeda yang terukur.
- **Jangan pernah** membagi scene rata dari panjang naskah, dan **jangan
  pernah** memakai rata-rata kata/detik buat menentukan boundary atau beat
  di dalam scene. Cara bicara Putra tidak rata (ngebut 3–4,8 kata/detik,
  lalu diam lama; dia juga mengeja URL huruf per huruf) — tebakan rata-rata
  meleset 1–3 detik, dan jeda bisa terpetakan ke kalimat yang salah.
- **Transkripsi dulu dengan Whisper** sebelum mapping jeda ke kalimat dan
  sebelum memotong/menyambung audio. Jeda saja tidak cukup: jeda di 28,5
  detik pernah dikira sesudah "Burp Suite" padahal sesudah "cuy." — semua
  boundary jadi 7–8 detik terlalu cepat dan satu audio terduplikasi.
  Whisper tiny kadang salah dengar kata cepat/kasual — verifikasi kata yang
  meragukan dengan Whisper small.
- Cek boundary terukur terhadap kata yang harus jatuh di tiap scene; geser
  boundary kalau ada kata yang nyebrang scene.

## 4. Tampilkan adegannya, jangan tulis omongannya

- Narasi menjelaskan, animasi MENUNJUKKAN adegan dramatis dari contohnya.
- **Jangan pernah** menulis kalimat yang diucapkan sebagai teks di layar —
  rasanya kayak anak presentasi. Teks di layar hanya label pendek (2–4 kata)
  dan teks yang memang ada di dalam mockup HP/browser/aplikasi.
- **17 detik pertama harus memancing penonton** (hook), bukan penjelasan
  statis. Langsung ke contoh konkret dulu, definisi belakangan. Pembukaan
  yang terasa "jelasin tanpa contoh" akan bikin penonton pergi.
- Buat video mengalir kayak rekaman layar: kursor bergerak, klik (dengan
  ripple), mengetik huruf per huruf di address bar/field, scroll halaman
  (scrollbar ikut gerak), loading, lalu BOOM. Kursor jangan diam >2 detik;
  tiap scene dibuka dengan kursor yang sudah bergerak.
- Layout harus PADAT kayak website asli (navbar, tabel, kartu, ticker,
  diagram) — bukan mockup kosong dengan kotak besar. Elemen masuk berurutan
  rapat (~1 detik), jangan ada jeda mati >2 detik di dalam scene.
- **Gate container sampai isinya muncul** — termasuk footer. Tabel/kartu
  DAN footer-nya tetap tersembunyi sampai baris/elemennya masuk, kalau
  tidak penonton melihat kotak kosong. Baris pertama muncul di frame yang
  sama dengan container-nya.
- Satu kategori OWASP = satu episode besar yang dipecah jadi beberapa video
  pendek; tiap video = 1 kerentanan + contoh dramatis + dampak + cara aman.
  Urutan episode mengikuti seberapa umum kerentanan itu dikenal pasar,
  bukan nomor urut OWASP-nya.

## 5. Tampilan standar series

- **Vertikal saja: 1080×1920, 60fps**, kecuali user minta lain.
- **Tema PUTIH/TERANG**, bukan dark. Background `#FAFAF9`, kartu putih,
  teks utama `#1C1917`, teks redup `#57534E`, merah `#EF4444`, oranye
  `#F97316`, amber `#D97706`, hijau `#16A34A`, cyan `#0891B2`. (Kuning
  pucat `#FBBF24` dan cyan pucat `#22D3EE` tidak terbaca di atas putih.)
  Banner peringatan, counter, dan perisai tetap gelap/tebal supaya kontras.
  Flash BOOM warna merah (flash putih tidak kelihatan di tema putih);
  ripple klik warna merah.
- **Sisi kiri-kanan animasi harus KOSONG selama video** — user menambahkan
  subtitle/terjemahan sendiri di sana. Animasi hidup di dalam frame HP.
- Animasi di dalam **frame HP** (bezel + layar + status bar + dynamic
  island + home indicator). Konten scene mulai di bawah y 180 (header
  browser menutupi sampai y 180).
- **Presenter KAITO full-body di kanan bawah** (`starter/src/
  PresenterKaitoFullBody.tsx`, gambar `assets/kaito-fullbody.png`).
  Mulut digerakkan amplitudo audio asli (`useAudioData` +
  `visualizeAudio` dari `@remotion/media-utils`), posisi mulut
  (50.4%, 16.9%) dari gambar, badan bergoyang, mata berkedip. **Prop
  `audioSrc` WAJIB diisi file narasi episode itu** (tidak ada default —
  default lama menunjuk file episode lama yang tidak ada di starter).
  Presenter menempati x 816–1056, y 1416–1920 — strip/label bawah maksimal
  lebar 740 (x 50–790) supaya tidak tertutup presenter.
- **Presenter tidak terikat ke KAITO — karakternya bisa diganti.** Gambar
  + posisi mulut/mata (%) + warna `SKIN` + label nama, semua bisa di-swap;
  lihat `docs/CHARACTER_SWAP.md`. Placeholder robot netral sudah disertakan
  (`assets/placeholder-avatar.png`, `assets/placeholder-fullbody.png`)
  dengan angka terukur — KAITO tetap default, tapi pembeli bisa pakai
  karakter sendiri dalam ~5 menit.
- **Jangan pernah pakai emoji berwarna** di komponen Remotion — headless
  Chrome di Linux sering tidak punya font emoji, semua emoji jadi kotak
  kosong "□". Simbol yang aman: ✓ ✕ → ≠ ⚠ ★ ● ↓.
- Counter angka harus di-clamp (`interpolate` Remotion mengekstrapolasi
  melewati batas kalau tidak di-clamp) — lihat `clamp01` di `CursorKit`.
- Panel yang digantikan panel lain harus dimatikan (gate off) saat panel
  baru muncul, kalau tidak panel lama menutupi yang baru.
- **Setiap revisi = file baru dengan nama berversi** (v7, v8, v9…).
  Jangan pernah menimpa file versi lama — HP user men-cache nama file yang
  sama sehingga revisi terlihat "tidak berubah". Versi lama jangan dihapus;
  yang boleh di-upload hanya versi FINAL yang disetujui user.

## 6. Kit bersama (starter/src)

- **`CursorKit.tsx`** — tema warna, `Cursor`, `ClickRipples`, `Chip`,
  `ProgressBar`, `BgGrid`, `GlowBlobs`, `Particles`, `pathPos`, `clamp01`.
  Pakai ini di semua episode supaya tampilannya konsisten.
- **`PresenterKaitoFullBody.tsx`** — presenter full-body (lihat §5).
- **`PresenterKaito.tsx`** — presenter kepala saja (kiri bawah), untuk
  varian tertentu.
- Pola komponen: root memakai `useCurrentFrame()`; scene dipilih dari
  threshold frame; scene menerima frame LOKAL scene (`lf`) sebagai prop
  `f` + `fps`. Root me-render `<Audio>`, background, scene aktif,
  presenter, dan progress bar di dalam `AbsoluteFill`.
- Satu episode = satu file komponen + satu composition id, didaftarkan di
  `src/Root.tsx`. Tiap revisi = file baru (pola `NamaV4…V11`).

## 7. Alur kerja: stills dulu, render belakangan

1. Bangun/ubah komponen, cek TypeScript: `npx tsc --noEmit`.
2. Render still di beberapa frame kunci (`npx remotion still <id>
   --frame=N check/<nama>/still-N.png`) dan PERIKSA: judul terpotong,
   banner terpotong, tabel kosong, strip tertutup presenter, emoji kotak,
   teks tidak terbaca di tema putih. Perbaiki dulu, jangan langsung render
   penuh. (Catatan: posisi dari hitungan kode bisa meleset ~100–280px dari
   hasil render karena metrik font headless Chrome berbeda — ukur target
   klik kursor dari frame render, bukan dari matematika kode.)
3. Kirim still ke user, tunggu persetujuan, baru render penuh:
   `npx remotion render <id> out/<nama>-v<N>.mp4 --concurrency=1`
   (naikkan concurrency kalau RAM laptop memungkinkan; tiap frame 1080×1920
   60fps cukup berat — awasi RAM).
4. Verifikasi hasil dengan `ffprobe` (durasi, resolusi, fps, audio) dan
   baca 2–3 frame dari hasil render. Kalau ada audio narasi, transkripsi
   ulang hasil render dengan Whisper untuk memastikan tidak ada duplikasi
   atau potongan salah.
5. Serahkan file vertikal + durasi + cek yang dijalankan, dan sebutkan
   versi mana yang disetujui untuk upload. Caption + thumbnail disiapkan
   terpisah (lihat §8–§9).

## 8. Panduan gambar & avatar KAITO

- **Identitas KAITO** (`assets/avatar.png`): cowok anime rambut hitam
  highlight biru, headset, jaket hitam motif sirkuit biru. Ini SATU-SATUNYA
  wajah KAITO — pakai file ini sebagai referensi di semua gambar (thumbnail,
  scene, avatar). Jangan ganti wajahnya, jangan pakai nama user di gambar.
- **Full-body presenter** (`assets/kaito-fullbody.png`, 1120×2240):
  dipakai presenter di video; mulut di (50.4%, 16.9%).
- **Template thumbnail series** (gaya IDOR, terbukti berhasil): background
  gradient merah→oranye, badge topik kiri atas (mis. `OWASP A05`), judul
  BESAR putih outline hitam + subjudul kuning, KAITO kaget di kanan sambil
  menunjuk ke kiri, mockup browser/aplikasi di bawah judul. Vertikal 9:16
  (1152×2048).
  - **Perhatian**: generator gambar kadang menolak prompt thumbnail yang
    berisi string payload serangan (mis. `admin' or '1'='1`). Kalau ditolak,
    JANGAN coba-coba memutar lewat jalur lain — ulangi dengan prompt yang
    sama tapi tanpa string payload (pakai mockup URL/admin saja). Kalau
    tetap ditolak, fallback-nya frame dari video itu sendiri.
- **Gambar scene (bukan video)**: generate dengan gaya Studio Ghibli bila
  diminta; vertikal 9:16 untuk Shorts/Reels.
- **Caption**: makian HANYA di audio, caption tetap bersih (TikTok/IG
  memindai teks lebih ketat daripada audio). Pola pinned comment: minta
  penonton cerita pengalaman mereka supaya komentar ramai. CTA:
  "Mau belajar hacking defensif? DM aja."

## 9. Teknik layer: gambar diam → video hidup (anti-kaku)

Video "video as code" terasa kaku kalau karakternya satu foto beku. Obatnya
adalah memisah gambar jadi layer yang masing-masing bergerak sedikit:

1. **Generate per layer di atas magenta datar `#FF00FF`**: interior,
   panorama latar, tiap karakter, hewan/objek — masing-masing satu gambar
   dengan background magenta polos.
2. **Potong magenta jadi transparan dengan `tools/keymagenta.py`**
   (distance-ramp alpha + despill + erosi alpha 1px). **Jangan pakai
   `ffmpeg colorkey` biasa** — ia meninggalkan fringe magenta di tepi.
   Cek hasil dengan mengomposit di atas background biru sebelum dipakai.
3. **Susun di Remotion** (bawah → atas): panorama (scroll pelan, 2 copy
   berdampingan supaya tidak ada seam; scroll tanpa wrap supaya seam tidak
   pernah masuk frame) → objek terbang → interior (STATIS — kamera diam)
   → cahaya/effect → uap/asap.
4. **Kamera TIDAK PERNAH zoom/pan.** Yang bergerak hanya latarnya.
5. **Biar tidak kaku — breathing layer**: tiap karakter jadi layer sendiri
   dengan napas — scale 1.00→1.015 + naik-turun 2–3px (sine, fase
   beda-beda tiap karakter). Ayah + kuda: layer sendiri, ngayun ±6px
   mengikuti irama jalan. Baby dragon tidur: scale napas pelan.
6. **World-bob**: panorama + objek langit naik-turun halus ±4px (suspensi
   kendaraan di jalan). Secara fisika ini benar: kamera menempel di dalam
   kendaraan, jadi interior diam relatif terhadap kamera, dunia luar yang
   naik-turun. Interior JANGAN ikut digoyang.
7. **Kehidupan ambient (murah, efek besar)**: burung jauh bentuk "v"
   nyebrang langit dengan sayap mengepak, kelopak/daun jatuh bergoyang,
   uap teh naik (puff loop), api lentera flicker 2 frekuensi, aliran teh
   dari ceret ke cangkir.
8. Kalau satu scene tetap terasa mati, sisipkan klip pendek AI-generated
   sebagai cutaway sinematik di antara scene dramatis — series look tetap
   dipertahankan di sisa video.

## 10. Larangan

- Jangan pakai data simulasi/placeholder dan mengaku itu data nyata.
- Jangan generate ulang narasi hanya untuk retry (kena charge dobel).
- Jangan menimpa file versi lama; jangan upload versi yang sudah digantikan.
- Jangan taruh kredensial di repo. Jangan beli lisensi.
- Jangan pakai emoji berwarna di komponen Remotion.
- Jangan mengklaim lisensi tool pihak ketiga: Remotion, ffmpeg,
  faster-whisper, Edge TTS, gTTS, dan ElevenLabs punya lisensi/terms
  masing-masing — periksa yang terbaru sebelum penggunaan komersial
  (khususnya apakah pemakaianmu butuh company license Remotion,
  lihat remotion.dev/license). Aturan "gratis untuk tim ≤3 orang" di skill
  ini adalah ringkasan, bukan nasihat hukum.
