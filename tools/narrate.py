#!/usr/bin/env python3
"""Generate narration audio for KAITO videos.

Two engines:

  gtts (free)       : Google Translate TTS — FREE, no API key, no account.
                    Indonesian (lang=id). Robotic voice, but intelligible
                    and it works from anywhere, including behind proxies.
                    Install: pip install gTTS

  edge (default)  : Microsoft Edge TTS — FREE, no API key, no account.
                    Indonesian voices: id-ID-ArdiNeural (male),
                    id-ID-GadisNeural (female). Better voice than gTTS.
                    Needs direct internet to speech.platform.bing.com —
                    it fails behind proxies that block that host.
                    Install: pip install edge-tts

  elevenlabs      : ElevenLabs API — the Putra voice (toxic doctor) used
                    in the real series. Needs ELEVENLABS_API_KEY in the
                    environment. Never paste the key in chat or in a file;
                    export it in the shell: export ELEVENLABS_API_KEY=...
                    Putra is a public library voice, so it works on any
                    free ElevenLabs account (10.000 credits/month).
                    The script prints the character count first so you can
                    estimate the cost before generating.

On Ubuntu/Debian (incl. WSL) plain `pip install` is blocked by PEP 668 —
use a virtualenv:
  python3 -m venv .venv && .venv/bin/pip install edge-tts gTTS

Usage:
  python3 tools/narrate.py --text-file naskah.txt --out public/narasi-test.mp3
  python3 tools/narrate.py --text "woi, password lu 123456?" --out public/narasi-test.mp3
  python3 tools/narrate.py --text-file naskah.txt --out public/narasi-putra.mp3 --engine elevenlabs
  python3 tools/narrate.py --text-file naskah.txt --out public/narasi.mp3 --engine edge --voice id-ID-GadisNeural --rate +10%

After generating, pad the audio to a whole second (the skill requires it):
  ffmpeg -y -i public/narasi-test.mp3 -af apad -t 16 public/narasi-test-16detik.mp3
Never time-stretch (atempo) — it makes the voice sound wrong.
"""
import argparse
import asyncio
import json
import os
import sys
import urllib.request

PUTRA_VOICE_ID = "RWiGLY9uXI70QL540WNd"
ELEVENLABS_MODEL = "eleven_v4"
DEFAULT_EDGE_VOICE = "id-ID-ArdiNeural"


def generate_edge(text, out_path, voice, rate):
    try:
        import edge_tts
    except ImportError:
        print("edge-tts is not installed. Run: pip install edge-tts", file=sys.stderr)
        sys.exit(1)

    async def _run():
        communicate = edge_tts.Communicate(text, voice, rate=rate)
        await communicate.save(out_path)

    asyncio.run(_run())
    print(f"wrote {out_path} (edge, voice={voice}, rate={rate})")


def generate_gtts(text, out_path, lang="id", slow=False):
    try:
        from gtts import gTTS
    except ImportError:
        print("gTTS is not installed. Run: pip install gTTS", file=sys.stderr)
        sys.exit(1)
    gTTS(text=text, lang=lang, slow=slow).save(out_path)
    print(f"wrote {out_path} (gtts, lang={lang})")


def generate_elevenlabs(text, out_path, voice_id):
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        print("ELEVENLABS_API_KEY is not set. Export it first:", file=sys.stderr)
        print("  export ELEVENLABS_API_KEY=...", file=sys.stderr)
        print("Never paste the key in chat or save it in a file.", file=sys.stderr)
        sys.exit(1)

    print(f"characters: {len(text)} (ElevenLabs charges per character)")
    url = (
        "https://api.elevenlabs.io/v1/text-to-speech/"
        f"{voice_id}?output_format=mp3_44100_128"
    )
    payload = json.dumps(
        {
            "text": text,
            "model_id": ELEVENLABS_MODEL,
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            audio = resp.read()
    except urllib.error.HTTPError as e:
        print(f"ElevenLabs error {e.code}: {e.read().decode('utf-8', 'replace')[:500]}", file=sys.stderr)
        sys.exit(1)
    with open(out_path, "wb") as f:
        f.write(audio)
    print(f"wrote {out_path} (elevenlabs, voice={voice_id}, {len(audio)} bytes)")


def main():
    parser = argparse.ArgumentParser(description="Generate KAITO narration audio.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--text", help="Narration text (inline).")
    group.add_argument("--text-file", help="Path to a file with the narration text.")
    parser.add_argument("--out", required=True, help="Output MP3 path.")
    parser.add_argument(
        "--engine",
        choices=["edge", "elevenlabs", "gtts"],
        default="edge",
        help="TTS engine (default: edge, free, no key). gtts is the most compatible free fallback.",
    )
    parser.add_argument(
        "--voice",
        default=None,
        help="Edge voice (default id-ID-ArdiNeural) or ElevenLabs voice id (default Putra).",
    )
    parser.add_argument(
        "--rate",
        default="+0%",
        help="Edge TTS speaking rate, e.g. +10%% or -10%% (edge only).",
    )
    args = parser.parse_args()

    if args.text_file:
        with open(args.text_file, encoding="utf-8") as f:
            text = f.read().strip()
    else:
        text = args.text.strip()
    if not text:
        print("Empty narration text.", file=sys.stderr)
        sys.exit(1)

    if args.engine == "edge":
        generate_edge(text, args.out, args.voice or DEFAULT_EDGE_VOICE, args.rate)
    elif args.engine == "gtts":
        generate_gtts(text, args.out)
    else:
        generate_elevenlabs(text, args.out, args.voice or PUTRA_VOICE_ID)


if __name__ == "__main__":
    main()
