# kaito-video-skill

Skill + starter kit buat agent yang bikin video vertikal gaya KAITO dengan
Remotion ("video as code") + gambar AI. Dijalankan di **Linux lokal / WSL
laptop — tanpa VPS, tanpa server**. Render lokal.

**Cocok buat:** Antigravity CLI (`agy`) · Claude Code · Codex CLI · Muse AI — agent coding apa pun yang bisa baca file dan jalanin shell. (Teruji di Gemini CLI, pendahulu `agy`.)

Isi repo:

| Path | Isi |
| --- | --- |
| `SKILL.md` | Skill lengkap: alur produksi video, aturan timing narasi, tampilan series, panduan gambar/avatar, teknik layer anti-kaku. **Baca ini dulu sebelum bikin apa pun.** |
| `skill.yaml` | Metadata skill. |
| `assets/avatar.png` | Wajah KAITO — referensi identitas di semua gambar. |
| `assets/kaito-fullbody.png` | Presenter full-body (mulut di 50.4%, 16.9%). |
| `assets/placeholder-avatar.png` + `assets/placeholder-fullbody.png` | Robot netral — presenter placeholder, bisa dipakai apa adanya atau diganti karakter sendiri (mulut avatar 50.3%, 69.4%; mulut full-body 50.2%, 27.2%). |
| `docs/CHARACTER_SWAP.md` | Panduan ganti karakter presenter: syarat gambar, cara ukur posisi mulut/mata, angka KAITO vs robot, langkah swap + verifikasi. |
| `starter/src/` | `CursorKit.tsx`, `PresenterKaitoFullBody.tsx`, `PresenterKaito.tsx` — copy ke `src/` project Remotion. |
| `tools/keymagenta.py` | Potong background magenta `#FF00FF` jadi transparan (pakai ini, jangan `ffmpeg colorkey`). |
| `tools/narrate.py` | Generate narasi: `gtts` (gratis, paling gampang), `edge` (gratis, suara lebih natural), `elevenlabs` (suara Putra asli, butuh `ELEVENLABS_API_KEY`). |
| `LICENSE` | MIT untuk kode + teks skill. Gambar KAITO (`assets/`) punya aturan sendiri — baca bagian Aset di file itu. |

## Quickstart buat agent

```bash
git clone https://github.com/kaito-kenn/kaito-video-skill.git
cat kaito-video-skill/SKILL.md   # baca sampai habis, ikuti aturannya

# Project Remotion baru (atau pakai project lama):
npx create-video@latest
npm i remotion @remotion/cli @remotion/media-utils
cp kaito-video-skill/starter/src/*.tsx src/
cp kaito-video-skill/assets/*.png public/
sudo apt install fonts-liberation fonts-noto-core fonts-dejavu-core  # font sistem buat render teks
python3 -m venv .venv && .venv/bin/pip install faster-whisper edge-tts gTTS numpy Pillow  # narasi + transkripsi
```

## Kebutuhan

- Node.js 20+ (disarankan 24), npm, ffmpeg + ffprobe sistem, Python 3.
- Font sistem terinstal (lihat quickstart) — kalau tidak, teks bisa jatuh ke
  fallback jelek atau jadi kotak kosong di Linux headless/WSL.
- Akun ElevenLabs (gratis) untuk narasi voice Putra — public library voice,
  bisa dipakai dari akun mana pun. Tanpa itu, pakai `tools/narrate.py`
  dengan mesin `gtts` atau `edge` (gratis, tanpa key).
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

- **Kode + teks skill: MIT** — lihat `LICENSE`. Bebas dipakai, diubah,
  dan dijual ulang sebagai bagian dari project turunan.
- **Gambar KAITO (`assets/avatar.png`, `assets/kaito-fullbody.png`):**
  boleh dipakai di video yang dibuat dengan skill ini; tidak boleh dijual
  ulang sebagai aset standalone atau diklaim sebagai karakter sendiri.
  Detailnya di bagian Aset pada file `LICENSE`.
- **Tool pihak ketiga** (Remotion, ffmpeg, faster-whisper, Edge TTS, gTTS,
  ElevenLabs) punya lisensi/terms masing-masing — periksa yang terbaru
  sebelum penggunaan komersial, khususnya apakah pemakaianmu butuh company
  license Remotion (remotion.dev/license).

Jangan taruh API key atau kredensial di repo ini.
