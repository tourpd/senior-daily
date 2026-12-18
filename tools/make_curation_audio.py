#!/usr/bin/env python3
"""명화 큐레이터·꽃꽂이 코너의 음성 해설(MP3)을 만듭니다. (edge-tts · 무료 인공지능 음성)

   해설 대본은 content/_shared/art.json · content/_shared/flowers.json 의 narration 에 있습니다.
   파일 이름은 날짜와 무관하게 고정입니다(audio/art-<slug>.mp3, audio/flower-<slug>.mp3).
   그림과 꽃은 날마다 돌아가며 쓰이므로, 한 번 만들어 두면 새 호마다 다시 만들 필요가 없습니다.

   쓰는 법:
       python3 tools/make_curation_audio.py            # 없는 것만 만들기
       python3 tools/make_curation_audio.py --all      # 전부 다시 만들기
       python3 tools/make_curation_audio.py --lead     # 기존 파일 맨 앞에 0.6초 무음만 다시 붙이기
       python3 tools/make_curation_audio.py --seconds  # 만든 뒤 art.json·flowers.json 의 audioSec 갱신

   모든 오디오는 맨 앞에 0.6초(LEAD_SILENCE) 무음을 붙여 첫 글자가 잘리지 않게 만듭니다.
"""
import asyncio, json, os, subprocess, sys
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(ROOT, "content", "_shared")
AUDIO = os.path.join(ROOT, "audio")
os.makedirs(AUDIO, exist_ok=True)

# 코너별 성우 배정 (2026-12-18 대표 지시): 큐레이터는 차분한 남성 해설자, 플로리스트는 밝고 생동감 있는 여성.
CURATOR = dict(voice="ko-kr-storyteller-1")
FLORIST = dict(voice="ko-kr-podcaster-4")

# 모든 오디오 맨 앞 한 호흡(0.6초) 무음 — 첫 글자가 잘리지 않게 (2026-12-18 대표 지시: "한 호흡 쉬고 들어가")
LEAD_SILENCE = 0.6


def bitrate_label(src):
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


def add_lead_silence(path, sec=LEAD_SILENCE):
    """맨 앞에 한 호흡(0.6초) 무음을 붙입니다 — 첫 글자가 잘리지 않게."""
    tmp = path + ".lead.mp3"
    ms = int(round(sec * 1000))
    rate = bitrate_label(path)
    subprocess.run(["ffmpeg", "-y", "-i", path, "-af", "adelay=%d:all=1" % ms,
                    "-c:a", "libmp3lame", "-b:a", rate, tmp], check=True, capture_output=True)
    os.replace(tmp, path)
    return path


def load(name):
    p = os.path.join(SHARED, name)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def save(name, data):
    p = os.path.join(SHARED, name)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def dur(path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "default=nw=1:nk=1", path],
                             capture_output=True, text=True)
        return float(out.stdout.strip())
    except Exception:
        return 0.0


async def speak(path, text, style):
    r = subprocess.run(["speech", text, "--voice", style["voice"], "--out", path],
                       capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(path) or os.path.getsize(path) < 400:
        raise RuntimeError("speech 실패(%s): %s" % (style["voice"], (r.stderr or r.stdout)[:300]))


async def main(argv):
    force = "--all" in argv
    lead = "--lead" in argv          # 기존 파일에 맨 앞 0.6초 무음만 다시 붙이기(다시 읽지 않음)
    write_sec = "--seconds" in argv
    jobs = []

    art = load("art.json")
    if art:
        for p in art.get("paintings", []):
            jobs.append((os.path.join(AUDIO, "art-%s.mp3" % p["slug"]), p.get("narration") or p.get("say", ""),
                         CURATOR, "art.json", p))
    fl = load("flowers.json")
    if fl:
        for a in fl.get("arrangements", []):
            jobs.append((os.path.join(AUDIO, "flower-%s.mp3" % a["slug"]), a.get("narration", ""),
                         FLORIST, "flowers.json", a))

    for path, text, style, owner, item in jobs:
        if not text:
            print("  ! 대본 없음:", os.path.basename(path))
            continue
        if force or not os.path.exists(path):
            await speak(path, text, style)
            add_lead_silence(path)     # 맨 앞 0.6초 한 호흡
        elif lead:
            add_lead_silence(path)
        d = dur(path)
        sec = int(round(d))
        print("  · %-34s %5.1f초  (%4.0f KB)" % (os.path.basename(path), d, os.path.getsize(path) / 1024))
        if write_sec and sec > 0:
            item["audioSec"] = str(sec)

    if write_sec:
        if art:
            save("art.json", art)
        if fl:
            save("flowers.json", fl)
        print("  · audioSec 를 art.json · flowers.json 에 적었습니다.")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
