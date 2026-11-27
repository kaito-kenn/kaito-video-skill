# kaito-video-skill

Skill + starter kit buat agent yang bikin video vertikal gaya KAITO dengan
Remotion ("video as code") + gambar AI. Dijalankan di **Linux lokal / WSL
laptop — tanpa VPS, tanpa server**. Render lokal.

Isi repo:

| Path | Isi |
| --- | --- |
| `SKILL.md` | Skill lengkap: alur produksi video, aturan timing narasi, tampilan series, panduan gambar/avatar, teknik layer anti-kaku. **Baca ini dulu sebelum bikin apa pun.** |
| `skill.yaml` | Metadata skill. |
| `assets/avatar.png` | Wajah KAITO — referensi identitas di semua gambar. |
| `assets/kaito-fullbody.png` | Presenter full-body (mulut di 50.4%, 16.9%). |
| `starter/src/` | `CursorKit.tsx`, `PresenterKaitoFullBody.tsx`, `PresenterKaito.tsx` — copy ke `src/` project Remotion. |
| `tools/keymagenta.py` | Potong background magenta `#FF00FF` jadi transparan (pakai ini, jangan `ffmpeg colorkey`). |

## Quickstart buat agent

```bash
git clone https://github.com/kaito-kenn/kaito-video-skill.git
cat kaito-video-skill/SKILL.md   # baca sampai habis, ikuti aturannya

# Project Remotion baru (atau pakai project lama):
npx create-video@latest
npm i remotion @remotion/cli @remotion/media-utils
cp kaito-video-skill/starter/src/*.tsx src/
cp kaito-video-skill/assets/*.png public/
pip install faster-whisper numpy Pillow   # buat transkripsi narasi
```

## Kebutuhan

- Node.js 20+ (disarankan 24), npm, ffmpeg, Python 3.
- Akun ElevenLabs (gratis) untuk narasi voice Putra — public library voice,
  bisa dipakai dari akun mana pun.
- Chrome headless diunduh otomatis oleh Remotion saat render pertama.

## Aturan emas (ringkas — detailnya di SKILL.md)

1. Narasi dulu, ukur jeda + transkripsi dengan Whisper dulu, baru tentukan
   timing scene. Jangan pernah tebak dari rata-rata kata/detik.
2. Animasi MENUNJUKKAN adegan, bukan menulis omongan di layar.
   Label layar maksimal 2–4 kata. Hook 17 detik pertama, contoh dulu baru
   definisi.
3. Vertikal 1080×1920 60fps, tema putih/terang, frame HP, presenter KAITO
   kanan bawah, sisi kiri-kanan kosong buat subtitle user.
4. Stills dulu, kirim ke user, tunggu approve, baru render penuh.
5. Setiap revisi = file baru berversi (v7, v8, v9…). Jangan timpa versi lama.
6. Kamera tidak pernah zoom/pan — yang bergerak hanya latarnya. Biar tidak
   kaku, tiap karakter jadi breathing layer (§9 SKILL.md).

## Lisensi

Skill dan starter kit bebas dipakai buat project KAITO. Jangan taruh API key
atau kredensial di repo ini.
