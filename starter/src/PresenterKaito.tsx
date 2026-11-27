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
 * PresenterKaito — avatar KAITO di pojok kiri bawah yang "ngomong"
 * mengikuti suara narasi.
 *
 * Cara kerja mulut (bukan animasi asal):
 * - `useAudioData` membaca file audio narasi (MP3 di public/).
 * - `visualizeAudio` tiap frame mengembalikan amplitudo per frekuensi;
 *   diambil nilai maksimum dari 48 bin frekuensi rendah-tengah
 *   (tempat energi suara manusia berada), lalu dihaluskan dengan
 *   rata-rata berbobot frame sekarang + 2 frame sebelumnya supaya
 *   mulut tidak bergetar liar.
 * - Nilai itu dinormalisasi ke 0..1 → tinggi ellipse mulut
 *   (tertutup ≈ 2px saat hening, terbuka lebar saat suara keras),
 *   bob kepala naik-turun, dan intensitas glow ring cyan.
 * - Mata berkedip berkala (kelopak warna kulit menutup mata
 *   selama ~7 frame tiap ~110 frame).
 *
 * Posisi mulut & mata diukur dari public/avatar.png:
 * mata di (38%, 48%) dan (60%, 46%), mulut (senyum) di (47%, 64%).
 */
export function PresenterKaito({
  size = 150,
  left = 24,
  bottom = 24,
  audioSrc,
}: {
  size?: number;
  left?: number;
  bottom?: number;
  // WAJIB: file narasi episode ini di public/ (mis. "narasi-password-kuat.mp3").
  // Tidak ada default — default lama menunjuk file episode lama yang tidak
  // ada di starter ini, dan diam-diam bikin presenter bisu.
  audioSrc: string;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile(audioSrc));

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

  // --- gerakan kepala: bob mengikuti volume + napas pelan saat diam ---
  const bobY = -vol * 6 + Math.sin(frame / 28) * 1.5;
  const tilt = Math.sin(frame / 45) * 2;

  // --- mulut: ellipse gelap di posisi mulut avatar ---
  const mouthW = size * (0.11 + vol * 0.06);
  const mouthH = Math.max(2, vol * size * 0.11);

  // --- kedip: tiap ~110 frame, kelopak menutup selama 7 frame ---
  const blinkCycle = frame % 110;
  const lid = blinkCycle < 7 ? Math.sin((blinkCycle / 7) * Math.PI) : 0;

  // --- masuk dari frame 0 ---
  const enter = spring({ frame, fps, config: { damping: 7 } });
  const enterScale = interpolate(enter, [0, 1], [0.3, 1]);

  // --- ring cyan berdenyut mengikuti suara ---
  const ringOpacity = 0.25 + vol * 0.55;
  const ringScale = 1 + 0.04 * Math.sin(frame / 9) + vol * 0.03;
  const glow = 20 + vol * 28;

  const eyeLid = (cxPct: number, cyPct: number) => ({
    position: "absolute" as const,
    left: `${cxPct}%`,
    top: `${cyPct}%`,
    width: size * 0.12,
    height: size * 0.075 * lid,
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
        left,
        bottom,
        width: size,
        height: size,
        zIndex: 10,
        transform: `translateY(${bobY}px) rotate(${tilt}deg) scale(${enterScale})`,
        opacity: interpolate(enter, [0, 1], [0, 1]),
      }}
    >
      {/* lingkaran avatar */}
      <div
        style={{
          position: "relative",
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          border: `4px solid ${CYAN}`,
          boxShadow: `0 0 ${glow}px rgba(34,211,238,${0.5 + vol * 0.5}), 0 0 60px rgba(34,211,238,0.25)`,
          backgroundColor: "#0B141A",
        }}
      >
        <Img
          src={staticFile("avatar.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {/* mulut: membuka mengikuti volume suara */}
        <div
          style={{
            position: "absolute",
            left: "47%",
            top: "63.5%",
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
        <div style={eyeLid(38, 48)} />
        <div style={eyeLid(60, 46)} />
      </div>

      {/* ring luar berdenyut */}
      <div
        style={{
          position: "absolute",
          inset: -9,
          borderRadius: "50%",
          border: `2px solid ${CYAN}`,
          opacity: ringOpacity,
          transform: `scale(${ringScale})`,
          pointerEvents: "none",
        }}
      />

      {/* label nama */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -13,
          transform: "translateX(-50%)",
          backgroundColor: "#0B141A",
          border: `2px solid ${CYAN}`,
          borderRadius: 999,
          padding: "4px 14px",
          color: CYAN,
          fontWeight: 900,
          fontSize: size >= 170 ? 16 : 14,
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
