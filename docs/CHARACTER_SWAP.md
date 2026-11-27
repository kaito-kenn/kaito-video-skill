# Ganti Karakter Presenter (Character Swap)

Presenter di skill ini **bukan terikat ke KAITO**. Wajahnya cuma gambar +
beberapa angka posisi di kode. Ganti 3 hal ini, presenter jadi karaktermu
sendiri — mulut tetap ngomong ngikutin suara narasi, mata tetap berkedip.

> **Jalan pintas (5 menit):** pakai placeholder robot yang sudah disertakan
> (`assets/placeholder-avatar.png`, `assets/placeholder-fullbody.png`).
> Angkanya sudah diukur dan ada di tabel bawah — tinggal copy file +
> tempel angka. Kalau mau pakai karakter sendiri, baca §3 dulu.

## 1. Cara kerja presenter (yang perlu kamu tahu)

- Gambar presenter dimuat dari `public/` lewat `staticFile(...)`.
- Mulut = ellipse gelap yang digambar **di atas** gambar, di posisi persen
  tertentu, tingginya membuka-menutup mengikuti volume audio asli
  (`useAudioData` + `visualizeAudio`).
- Mata berkedip = kelopak sewarna kulit/wajah (`SKIN`) yang menutup mata
  berkala di posisi persen tertentu.
- Label nama di bawah panel = teks biasa di kode.

Jadi yang menentukan "karakter" adalah: **file gambar + posisi mulut/mata
dalam persen + warna `SKIN` + teks label**. Sisanya (goyang badan, glow,
animasi masuk) tidak tergantung wajah.

## 2. Dua presenter, dua gambar

| Presenter | File komponen | File gambar di `public/` | Rasio & ukuran | Posisi di video |
| --- | --- | --- | --- | --- |
| Full-body (kanan bawah) | `starter/src/PresenterKaitoFullBody.tsx` | `kaito-fullbody.png` | **1:2**, 1120×2240 | x 816–1056, y 1416–1920 (default `height=420`) |
| Kepala saja (kiri bawah) | `starter/src/PresenterKaito.tsx` | `avatar.png` | **1:1** (kotak), 1080×1080 | pojok kiri bawah (default `size=150`) |

**Rasio itu wajib.** Panel full-body memakai `objectFit: "cover"` dengan
rasio 1:2 — kalau gambarmu 9:16 atau 3:4, gambar ter-crop dan semua persen
mulut/mata **bergeser**. Avatar kotak di-crop jadi lingkaran (simetris),
jadi gambar kotak apa pun aman selama wajah di tengah.

**Transparansi TIDAK dibutuhkan.** Panel punya background gelap
(`#0B141A`) + border cyan; gambar menutupi panel penuh. Background gambar
yang gelap dan polos paling aman (placeholder robot pakai `#0B141A` supaya
menyatu dengan panel).

## 3. Syarat gambar karakter sendiri

- **Menghadap depan, wajah di tengah.** Foto 3/4 atau profil bikin mulut
  tidak ketemu ellipse — presenter jadi "ngomong pakai pipi".
- **Mulut kelihatan, tidak tertutup** janggut lebat, masker, tangan, atau
  rambut. Mulut boleh garis tipis seperti robot — ellipse gelap akan
  menutupinya saat membuka.
- **Kepala di sepertiga atas gambar** (full-body): kepala ~17–30% tinggi
  gambar. Kalau kepala terlalu kecil, ellipse mulut jadi terlalu kecil
  dibanding wajah.
- **Background polos gelap** (disarankan `#0B141A`, sama dengan panel).
- **Satu karakter per gambar.** Jangan grup.

## 4. Cara ukur posisi mulut & mata (dalam persen)

```
x% = (koordinat x piksel titik tengah mulut / lebar gambar) × 100
y% = (koordinat y piksel titik tengah mulut / tinggi gambar) × 100
```

- Buka gambar di image viewer/editor apa pun, baca koordinat piksel
  titik tengah mulut, mata kiri, dan mata kanan.
- **Mata kiri/kanan = dari sudut pandang penonton** (mata yang tampil di
  kiri layar = "kiri" di kode). Urutan di kode: `eyeLid(kiri, ...)` dulu,
  baru `eyeLid(kanan, ...)`.
- Bulatkan ke 1 desimal (contoh: 50.2%, 27.2%). Presisi 0.5% sudah cukup —
  ellipse mulut punya toleransi beberapa piksel.
- **Warna `SKIN`**: ambil warna wajah di sekitar mata (bukan warna mata
  atau mulut). Pakai color picker di titik pipi/dahi. Kalau salah warna,
  kedipan kelihatan seperti noda.

## 5. Nilai terukur: KAITO vs placeholder robot

### Full-body — `PresenterKaitoFullBody.tsx`

| | KAITO (bawaan) | Robot placeholder |
| --- | --- | --- |
| Mulut | 50.4%, 16.9% | **50.2%, 27.2%** |
| Mata kiri (penonton) | 44.2%, 13.7% | **39.0%, 21.2%** |
| Mata kanan (penonton) | 54.3%, 13.0% | **61.9%, 21.2%** |
| `SKIN` (warna wajah) | `#F2D5C6` | **`#CFC6BD`** |
| Label | `KAITO` | nama karaktermu |

### Kepala saja — `PresenterKaito.tsx`

| | KAITO (bawaan) | Robot placeholder |
| --- | --- | --- |
| Mulut | 47%, 63.5% | **50.3%, 69.4%** |
| Mata kiri (penonton) | 38%, 48% | **33.0%, 49.2%** |
| Mata kanan (penonton) | 60%, 46% | **67.6%, 49.2%** |
| `SKIN` (warna wajah) | `#F2D5C6` | **`#CFC6BD`** |
| Label | `KAITO` | nama karaktermu |

(Kepala robot lebih besar dari kepala KAITO — makanya mulutnya lebih
rendah: 27.2% vs 16.9% di full-body, 69.4% vs 63.5% di avatar. Itu normal:
ukur karaktermu sendiri, jangan pakai angka KAITO.)

## 6. Langkah swap (pakai placeholder robot sebagai contoh)

### A. Ganti file gambar

```bash
cp assets/placeholder-fullbody.png public/kaito-fullbody.png
cp assets/placeholder-avatar.png public/avatar.png
```

Atau, kalau mau nama file sendiri (mis. `robot.png`), ubah string-nya di
komponen:

```tsx
// PresenterKaitoFullBody.tsx
<Img src={staticFile("robot.png")} ... />

// PresenterKaito.tsx
<Img src={staticFile("robot-avatar.png")} ... />
```

### B. Ganti angka posisi + warna + label

**`PresenterKaitoFullBody.tsx`:**

```tsx
const SKIN = "#CFC6BD"; // dulu "#F2D5C6"

// mulut (dulu left "50.4%", top "16.9%"):
left: "50.2%",
top: "27.2%",

// kelopak mata (dulu eyeLid(44.2, 13.7) dan eyeLid(54.3, 13.0)):
<div style={eyeLid(39.0, 21.2)} />
<div style={eyeLid(61.9, 21.2)} />

// label nama (dulu KAITO):
KAITO  →  ROBOT   // atau nama karaktermu
```

**`PresenterKaito.tsx`:**

```tsx
const SKIN = "#CFC6BD"; // dulu "#F2D5C6"

// mulut (dulu left "47%", top "63.5%"):
left: "50.3%",
top: "69.4%",

// kelopak mata (dulu eyeLid(38, 48) dan eyeLid(60, 46)):
<div style={eyeLid(33.0, 49.2)} />
<div style={eyeLid(67.6, 49.2)} />

// label nama (dulu KAITO):
KAITO  →  ROBOT   // atau nama karaktermu
```

### C. Verifikasi dengan satu still

Render satu frame di momen narasi sedang keras (bukan di jeda hening,
supaya mulut terbuka dan kelihatan):

```bash
npx remotion still <CompositionId> --frame=<frame-di-tengah-kalimat> out/cek-presenter.png
```

Cek di still: ellipse mulut **tepat di atas mulut gambar** (bukan di hidung
atau dagu), kelopak menutup di posisi mata, label terbaca. Kalau mulut
meleset >1% — ukur ulang §4, jangan tebak.

## 7. Jebakan umum

- **Pakai angka KAITO untuk wajah lain.** Tiap wajah beda posisi mulut.
  Selalu ukur ulang (§4). Ini penyebab #1 presenter "ngomong pakai pipi".
- **Gambar bukan 1:2 (full-body).** Panel `cover` meng-crop sisi gambar;
  persen x bergeser. Normalisasi dulu ke 1120×2240 (crop tengah + resize).
- **Wajah tidak di tengah / miring.** Ellipse mulut diposisikan dari persen
  gambar — wajah miring bikin mulut dan mata tidak segaris.
- **`SKIN` tidak cocok dengan wajah.** Kelopak berkedip jadi kelihatan
  seperti noda. Sample warna pipi, bukan warna mata.
- **Lupa ganti label.** Video jadi menampilkan nama "KAITO" di bawah
  karakter lain.
- **Kepala terlalu kecil di full-body.** Mulut jadi kecil sekali karena
  ukuran ellipse dihitung dari tinggi panel (`mouthH = vol × height ×
  0.02`). Kalau perlu, besarkan faktor `0.02` / `0.028` di kode mulut —
  tapi normalnya cukup pakai gambar yang kepalanya ~20% tinggi gambar.

## 8. Lisensi placeholder

Gambar robot placeholder (`assets/placeholder-*.png`) adalah bagian dari
skill ini — lisensinya sama dengan kode (MIT, lihat `LICENSE`). Bebas
dipakai di videomu, tidak ada nama/brand yang menempel. Gambar KAITO
(`assets/avatar.png`, `assets/kaito-fullbody.png`) punya aturan aset
sendiri di `LICENSE` — baca itu sebelum dipakai di luar skill ini.
