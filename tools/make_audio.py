#!/usr/bin/env python3
"""지면에 들어갈 소리(MP3)를 만듭니다. (성우 — speech CLI · edge-tts)

   코너별 성우 배정 (2026-12-18 대표 지시 — 코너마다 다른 목소리):
     · 시 낭독 (poem)                 ko-kr-storyteller-9  — 차분한 여성 해설자, 연과 연 사이 0.9초 여백
     · 고전 낭독 (story / classic)    손녀·손주 두 어린이  — content/_shared/classic.json 의 대화 대본
                                        (손녀: ko-kr-assistant-3 피치 ×1.15 / 손주: ko-kr-assistant-5 피치 ×1.22)
     · 고전 영어 명대사 (quote-en)    en-US-GuyNeural — 원어민 남성 (문장은 content/<날짜>/02-learn.html 의 data-quote-say)
     · 4개국어 한 마디 (hello-*)       ko: ko-kr-assistant-3 (밝은 여성) / en: en-US-JennyNeural /
                                        zh: zh-CN-XiaoyiNeural / ja: ja-JP-NanamiNeural

   쓰는 법:
       python3 tools/make_audio.py 2026-12-17            # 그날 소리 전부
       python3 tools/make_audio.py 2026-12-17 story      # 한 가지만 (poem|story|quote-en|hello-ko|...)
       python3 tools/make_audio.py 2026-12-17 --lead     # 이미 만든 그날 소리 맨 앞에 0.6초 무음만 다시 붙이기

   모든 오디오는 맨 앞에 0.6초(LEAD_SILENCE) 무음을 붙여 첫 글자가 잘리지 않게 만듭니다.
"""
import asyncio, html as htmllib, json, os, re, shutil, subprocess, sys, tempfile
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
CONTENT = os.path.join(ROOT, "content")
CLASSIC = os.path.join(CONTENT, "_shared", "classic.json")
os.makedirs(AUDIO, exist_ok=True)

# ── 성우 배정표 ──
POEM_VOICE = "ko-kr-storyteller-9"       # 차분한 여성 해설자 (시 낭독)
QUOTE_EN_VOICE = "en-US-GuyNeural"       # 원어민 남성 (고전 영어 명대사)
HELLO = [
    ("hello-ko", "ko-kr-assistant-3", "좋은 하루 보내세요."),
    ("hello-en", "en-US-JennyNeural", "Have a nice day."),
    ("hello-zh", "zh-CN-XiaoyiNeural", "祝您今天愉快。"),
    ("hello-ja", "ja-JP-NanamiNeural", "よい一日を。"),
]

# 2026-12-25(제9호) — 크리스티나 로제티 「깊은 겨울에(A Christmas Carol / In the Bleak Midwinter)」
POEM_STANZAS = [
    "깊은 겨울, 서리 바람이 울부짖고\n땅은 쇠처럼 단단하고 물은 돌 같았지\n눈 위에 또 눈이 내려 쌓인\n아주 먼 옛날 깊은 겨울이었네",
    "하늘도 우리 하나님을 다 담지 못하고\n땅도 그를 붙들지 못하네\n주님이 다스리러 오실 때 하늘과 땅은\n물러가고 말리라\n깊은 겨울, 마구간 하나면 충분했네\n전능하신 주 예수 그리스도께는",
    "천사들이 밤낮 예배하는 그분께\n한 아름 젖과 구유 가득 건초면 충분했지\n천사들이 엎드려 절하는 그분께\n소와 나귀, 낙타가 사랑을 바치네",
    "천사와 대천사가 모였을지라도\n그룹과 스랍이 허공을 채웠을지라도\n오직 그 어머니만이 처녀의 기쁨으로\n사랑하는 아기에게 입 맞추어 경배했네",
    "가난한 내가 그분께 무엇을 드릴까\n내가 목자라면 어린 양을 드렸으리\n내가 박사라면 내 몫을 다했으리\n내가 드릴 수 있는 것은 — 내 마음을 드리네",
]
POEM_GAP = 0.9
# 모든 오디오 맨 앞 한 호흡(0.6초) 무음 — 첫 글자가 잘리지 않게 (2026-12-18 대표 지시: "한 호흡 쉬고 들어가")
LEAD_SILENCE = 0.6

TMPBASE = os.path.join(os.path.dirname(ROOT), ".tmp")
os.makedirs(TMPBASE, exist_ok=True)
TMP = tempfile.mkdtemp(prefix="ep_audio_", dir=TMPBASE)


def clean():
    shutil.rmtree(TMP, ignore_errors=True)


def dur(path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "default=nw=1:nk=1", path], capture_output=True, text=True)
        return float(out.stdout.strip())
    except Exception:
        return 0.0


def speak(text, voice, out_mp3):
    """speech CLI 로 읽습니다(ko-kr-… · en-US-… 등)."""
    r = subprocess.run(["speech", text, "--voice", voice, "--out", out_mp3],
                       capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out_mp3) or os.path.getsize(out_mp3) < 400:
        raise RuntimeError("speech 실패(%s): %s" % (voice, (r.stderr or r.stdout)[:300]))


async def edge_say(text, voice, out_mp3, rate="-8%"):
    c = edge_tts.Communicate(text, voice, rate=rate)
    await c.save(out_mp3)


def to_wav(src_mp3, dst_wav, pitch=1.0, tempo=1.0):
    """mp3 → 44.1kHz 모노 wav. pitch>1 이면 목소리를 높입니다(어린아이 목소리 — 속도는 그대로)."""
    filters = []
    if abs(pitch - 1.0) > 1e-3:
        filters += ["asetrate=24000*%.4f" % pitch, "aresample=44100", "atempo=%.4f" % (1.0 / pitch)]
    if abs(tempo - 1.0) > 1e-3:
        filters.append("atempo=%.4f" % tempo)
    cmd = ["ffmpeg", "-y", "-i", src_mp3]
    if filters:
        cmd += ["-af", ",".join(filters)]
    cmd += ["-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", dst_wav]
    subprocess.run(cmd, check=True, capture_output=True)


def make_silence(sec, path):
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                    "-t", "%.2f" % sec, "-c:a", "pcm_s16le", path], check=True, capture_output=True)
    return path


def mp3_bitrate_label(src):
    """원본과 비슷한 크기로 다시 담도록 비트레이트를 고릅니다(48/64/96/128k)."""
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=bit_rate",
                              "-of", "default=nw=1:nk=1", src], capture_output=True, text=True)
        br = int(float(out.stdout.strip() or 0))
    except Exception:
        br = 0
    if 0 < br <= 56000:
        return "48k"
    if 0 < br <= 76000:
        return "64k"
    if 0 < br <= 104000:
        return "96k"
    return "128k"


def add_lead_silence(src, dst=None, sec=LEAD_SILENCE):
    """맨 앞에 한 호흡(0.6초) 무음을 붙입니다 — 첫 글자가 잘리지 않게.
    src 와 dst 가 같으면 임시 파일을 거쳐 바꿔 씁니다."""
    dst = dst or src
    tmp = os.path.join(TMP, "lead_" + os.path.basename(dst))
    ms = int(round(sec * 1000))
    rate = mp3_bitrate_label(src)
    subprocess.run(["ffmpeg", "-y", "-i", src, "-af", "adelay=%d:all=1" % ms,
                    "-c:a", "libmp3lame", "-b:a", rate, tmp], check=True, capture_output=True)
    shutil.move(tmp, dst)
    return dst


def concat_wavs(parts, out_mp3):
    seq = os.path.join(TMP, "seq_%d.txt" % (abs(hash(tuple(parts))) % 100000))
    with open(seq, "w", encoding="utf-8") as f:
        for p in parts:
            f.write("file '%s'\n" % p.replace("'", "'\\''"))
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", seq,
                    "-c:a", "libmp3lame", "-b:a", "128k", out_mp3], check=True, capture_output=True)


def make_poem(out_mp3):
    # 맨 앞 한 호흡(0.6초) 무음 — 첫 연 첫 글자가 잘리지 않게
    parts = [make_silence(LEAD_SILENCE, os.path.join(TMP, "lead.wav"))]
    gap = make_silence(POEM_GAP, os.path.join(TMP, "poem_gap.wav"))
    for i, stanza in enumerate(POEM_STANZAS, 1):
        m = os.path.join(TMP, "poem_%d.mp3" % i)
        w = os.path.join(TMP, "poem_%d.wav" % i)
        speak(stanza, POEM_VOICE, m)
        to_wav(m, w, tempo=0.88)   # 시는 조금 천천히 — 연 사이 0.9초 여백과 함께
        if i < len(POEM_STANZAS):
            parts += [w, gap]
        else:
            parts.append(w)
    concat_wavs(parts, out_mp3)


def make_classic(out_mp3):
    """고전 낭독 — 손녀·손주 두 어린이의 대화형 낭독 (상황극 포함)."""
    with open(CLASSIC, encoding="utf-8") as f:
        data = json.load(f)
    speakers = data["speakers"]
    turns = data["turns"]
    # 맨 앞 한 호흡(0.6초) 무음 — 첫 마디 첫 글자가 잘리지 않게
    parts = [make_silence(LEAD_SILENCE, os.path.join(TMP, "lead.wav"))]
    gap_short = make_silence(0.30, os.path.join(TMP, "gap_s.wav"))
    gap_long = make_silence(0.55, os.path.join(TMP, "gap_l.wav"))
    for i, t in enumerate(turns):
        who = t["who"]
        sp = speakers[who]
        m = os.path.join(TMP, "turn_%02d.mp3" % i)
        w = os.path.join(TMP, "turn_%02d.wav" % i)
        speak(t["say"], sp["voice"], m)
        to_wav(m, w, pitch=sp.get("pitch", 1.0))
        parts.append(w)
        if i < len(turns) - 1:
            parts.append(gap_long if t["say"].rstrip().endswith(("!", "?")) else gap_short)
    concat_wavs(parts, out_mp3)


def hello_texts(date_str):
    """그날 02-learn.html 에 적힌 4개국어 한 마디 문장(data-say)을 그대로 읽습니다."""
    p = os.path.join(CONTENT, date_str, "02-learn.html")
    with open(p, encoding="utf-8") as f:
        html = f.read()
    out = dict((h[0], h[2]) for h in HELLO)
    for code in ("ko", "en", "zh", "ja"):
        m = re.search(r'data-audio="audio/[^"]*-hello-%s\.mp3"[^>]*?data-say="([^"]+)"' % code, html)
        if m:
            out["hello-" + code] = htmllib.unescape(m.group(1))
    return out


def quote_text(date_str):
    p = os.path.join(CONTENT, date_str, "02-learn.html")
    with open(p, encoding="utf-8") as f:
        html = f.read()
    m = re.search(r'data-quote-say="([^"]+)"', html)
    if not m:
        raise RuntimeError("data-quote-say 를 찾지 못했습니다: " + p)
    return m.group(1).replace("&amp;", "&").replace("&quot;", '"').replace("&#39;", "'")


async def main(date_str, only=None):
    jobs = [
        ("poem", os.path.join(AUDIO, "%s-poem.mp3" % date_str)),
        ("story", os.path.join(AUDIO, "%s-story.mp3" % date_str)),
        ("quote-en", os.path.join(AUDIO, "%s-quote-en.mp3" % date_str)),
    ]
    for name, _voice, _text in HELLO:
        jobs.append((name, os.path.join(AUDIO, "%s-%s.mp3" % (date_str, name))))
    if only:
        jobs = [j for j in jobs if j[0] == only]

    for name, path in jobs:
        if name == "poem":
            make_poem(path)
        elif name == "story":
            make_classic(path)
        elif name == "quote-en":
            tmpm = os.path.join(TMP, "quote_en.mp3")
            await edge_say(quote_text(date_str), QUOTE_EN_VOICE, tmpm, rate="-8%")
            add_lead_silence(tmpm, path)   # 맨 앞 0.6초 한 호흡
        else:
            voice = dict((h[0], h[1]) for h in HELLO)[name]
            text = hello_texts(date_str)[name]
            tmpm = os.path.join(TMP, name + ".mp3")
            if name == "hello-ko":
                speak(text, voice, tmpm)
            else:
                await edge_say(text, voice, tmpm, rate="-8%")
            add_lead_silence(tmpm, path)   # 맨 앞 0.6초 한 호흡
        print("  · %-28s %6.1f초  (%4.0f KB)" % (os.path.basename(path), dur(path), os.path.getsize(path) / 1024))


if __name__ == "__main__":
    date = sys.argv[1] if len(sys.argv) > 1 else "2026-12-17"
    only = sys.argv[2] if len(sys.argv) > 2 else None
    if only == "--lead":
        # 이미 만든 그날 오디오 맨 앞에 0.6초 무음만 다시 붙입니다(다시 읽지 않음).
        for nm in ("poem", "story", "quote-en", "hello-ko", "hello-en", "hello-zh", "hello-ja"):
            p = os.path.join(AUDIO, "%s-%s.mp3" % (date, nm))
            if os.path.exists(p):
                add_lead_silence(p)
                print("  · %-28s %6.1f초  (%4.0f KB)" % (os.path.basename(p), dur(p), os.path.getsize(p) / 1024))
        clean()
        sys.exit(0)
    try:
        asyncio.run(main(date, only))
    finally:
        clean()
