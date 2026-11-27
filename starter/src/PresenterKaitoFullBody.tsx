import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

const CYAN = "#22D3EE";
const SKIN = "#F2D5C6";

/**
 * PresenterKaitoFullBody — KAITO SEBADAN di pojok kanan bawah yang
 * "ngomong" mengikuti suara narasi.
 *
 * Cara kerja mulut (bukan animasi asal) — sama seperti PresenterKaito:
 * - `useAudioData` membaca file audio narasi (MP3 di public/).
 * - `visualizeAudio` tiap frame mengembalikan amplitudo per frekuensi;
 *   diambil nilai maksimum dari 48 bin frekuensi rendah-tengah
 *   (tempat energi suara manusia berada), lalu dihaluskan dengan
 *   rata-rata berbobot frame sekarang + 2 frame sebelumnya.
 * - Nilai itu dinormalisasi ke 0..1 → tinggi ellipse mulut
 *   (tertutup ≈ 1,5px saat hening, terbuka lebar saat suara keras),
 *   goyang badan naik-turun, dan intensitas glow border panel.
 * - Mata berkedip berkala (kelopak warna kulit menutup mata
 *   selama ~7 frame tiap ~110 frame).
 * - Badan bergoyang pelan (sway) + napas saat diam.
 *
 * Posisi mulut & mata diukur dari public/kaito-fullbody.png
 * (1120x2240) via visual grounding:
 * mata di (44,2%, 13,7%) dan (54,3%, 13,0%), mulut di (50,4%, 16,9%).
 * Panel memakai rasio gambar yang sama (lebar = tinggi / 2) supaya
 * posisi persen mulut/mata tetap akurat.
 */
export function PresenterKaitoFullBody({
  height = 420,
  right = 24,
  bottom = 24,
  audioSrc,
}: {
  height?: number;
  right?: number;
  bottom?: number;
  // WAJIB: file narasi episode ini di public/ (mis. "narasi-password-kuat.mp3").
  // Tidak ada default — default lama menunjuk file episode lama yang tidak
  // ada di starter ini, dan diam-diam bikin presenter bisu.
  audioSrc: string;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile(audioSrc));
  const width = height / 2; // rasio gambar 1120:2240

  // --- volume suara per frame (0..1, dihaluskan) ---
  const getVol = (fr: number) => {
    if (!audioData) {
      return 0;
    }
    const safe = Math.max(0, fr);
    const samples = visualizeAudio({
      fps,
      frame: safe,
      audioData,
      numberOfSamples: 128,
    });
    let m = 0;
    for (let i = 0; i < 48; i++) {
      m = Math.max(m, samples[i] ?? 0);
    }
    return m;
  };
  const smooth =
    getVol(frame) * 0.55 + getVol(frame - 1) * 0.3 + getVol(frame - 2) * 0.15;
  const vol = interpolate(smooth, [0.008, 0.13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // --- gerakan badan: goyang mengikuti volume + napas pelan saat diam ---
  const bobY = -vol * 5 + Math.sin(frame / 28) * 1.5;
  const sway = Math.sin(frame / 50) * 1.2 + vol * 1.5;
  const breathe = 1 + 0.006 * Math.sin(frame / 30) + vol * 0.008;

  // --- mulut: ellipse gelap di posisi mulut gambar ---
  // Kepala ~17% tinggi gambar; mulut maks ~12% tinggi kepala.
  const mouthW = height * (0.028 + vol * 0.014);
  const mouthH = Math.max(1.5, vol * height * 0.02);

  // --- kedip: tiap ~110 frame, kelopak menutup selama 7 frame ---
  const blinkCycle = frame % 110;
  const lid = blinkCycle < 7 ? Math.sin((blinkCycle / 7) * Math.PI) : 0;

  // --- masuk dari frame 0 ---
  const enter = spring({ frame, fps, config: { damping: 7 } });
  const enterScale = interpolate(enter, [0, 1], [0.3, 1]);

  // --- border panel berdenyut mengikuti suara ---
  const ringOpacity = 0.3 + vol * 0.6;
  const glow = 18 + vol * 26;

  const eyeLid = (cxPct: number, cyPct: number) => ({
    position: "absolute" as const,
    left: `${cxPct}%`,
    top: `${cyPct}%`,
    width: width * 0.055,
    height: height * 0.011 * lid,
    transform: "translate(-50%, -50%)",
    borderRadius: "50%",
    backgroundColor: SKIN,
    opacity: lid > 0 ? 1 : 0,
    zIndex: 3,
  });

  return (
    <div
      style={{
        position: "absolute",
        right,
        bottom,
        width,
        height: height + 34,
        zIndex: 10,
        transform: `translateY(${bobY}px) rotate(${sway}deg) scale(${enterScale * breathe})`,
        transformOrigin: "bottom center",
        opacity: interpolate(enter, [0, 1], [0, 1]),
      }}
    >
      {/* panel presenter: gambar full-body */}
      <div
        style={{
          position: "relative",
          width,
          height,
          borderRadius: 24,
          overflow: "hidden",
          border: `3px solid ${CYAN}`,
          boxShadow: `0 0 ${glow}px rgba(34,211,238,${0.45 + vol * 0.5}), 0 20px 60px rgba(0,0,0,0.6)`,
          backgroundColor: "#0B141A",
        }}
      >
        <Img
          src={staticFile("kaito-fullbody.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {/* mulut: membuka mengikuti volume suara */}
        <div
          style={{
            position: "absolute",
            left: "50.4%",
            top: "16.9%",
            width: mouthW,
            height: mouthH,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            backgroundColor: "#3A1518",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.7)",
            zIndex: 2,
          }}
        />
        {/* kelopak mata (kedip) */}
        <div style={eyeLid(44.2, 13.7)} />
        <div style={eyeLid(54.3, 13.0)} />
      </div>

      {/* ring luar berdenyut mengikuti suara */}
      <div
        style={{
          position: "absolute",
          left: -8,
          top: -8,
          width: width + 16,
          height: height + 16,
          borderRadius: 30,
          border: `2px solid ${CYAN}`,
          opacity: ringOpacity,
          pointerEvents: "none",
        }}
      />

      {/* label nama */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 0,
          transform: "translateX(-50%)",
          backgroundColor: "#0B141A",
          border: `2px solid ${CYAN}`,
          borderRadius: 999,
          padding: "4px 14px",
          color: CYAN,
          fontWeight: 900,
          fontSize: height >= 480 ? 16 : 14,
          letterSpacing: 3,
          whiteSpace: "nowrap",
          boxShadow: `0 0 16px rgba(34,211,238,0.5)`,
          zIndex: 4,
        }}
      >
        KAITO
      </div>
    </div>
  );
}
