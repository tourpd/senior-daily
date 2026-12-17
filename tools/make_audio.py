#!/usr/bin/env python3
"""지면에 들어갈 소리(MP3)를 만듭니다. (edge-tts · 무료 인공지능 음성)
   쓰는 법: python3 tools/make_audio.py 2026-12-17
"""
import asyncio, os, sys, subprocess
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
os.makedirs(AUDIO, exist_ok=True)

# 시는 차분한 여성 성우(ko-KR-SunHiNeural)로, 느리게·낮게 읽고 연과 연 사이에 여백을 둡니다.
POEM = """죽는 날까지 하늘을 우러러,
한 점 부끄럼이 없기를.
잎새에 이는 바람에도
나는 괴로워했다……


별을 노래하는 마음으로
모든 죽어가는 것을 사랑해야지.
그리고 나한테 주어진 길을
걸어가야겠다……


오늘 밤에도, 별이 바람에 스치운다."""

STORY = """오늘은 옛이야기 한 토막을 들려 드리겠습니다. 콩쥐팥쥐입니다.

옛날 어느 마을에 콩쥐라는 착한 아이가 살았습니다.
콩쥐가 어릴 적에 어머니가 세상을 떠나자, 아버지는 새어머니를 맞아들였습니다.
새어머니는 딸 팥쥐를 데리고 왔습니다.

새어머니는 콩쥐에게만 일을 시켰습니다.
새벽에 일어나 물을 길어 오고, 밭을 매고, 밤늦게까지 베를 짰습니다.
팥쥐는 새 옷을 입고 놀기만 했습니다.

가을이 되어 마을 잔치가 열렸습니다.
새어머니는 팥쥐만 데리고 나가면서 콩쥐에게 말했습니다.
"논두렁을 다 매고, 물동이를 열 번 채우고, 이 구멍 하나에 벼 한 섬을 다 부어라.
하나라도 어기면 집에 들이지 않겠다."

콩쥐는 논두렁에 앉아 울었습니다.
그때 어디선가 큰 소 한 마리가 나타났습니다.
"콩쥐야, 울지 마라."
소가 논두렁을 단숨에 매 주었습니다.
참새 떼가 날아와 구멍 속에 벼를 하나씩 물어다 넣었습니다.
두꺼비가 물동이를 가득 채워 주었습니다.

그래도 콩쥐에게는 신발이 없었습니다.
하늘에서 내려온 할머니가 나무로 만든 신발 한 켤레를 주셨습니다.
콩쥐가 잔치에 가다가 다리 위에서 신발 한 짝을 물에 떨어뜨렸습니다.
마침 그 길로 지나던 고을 원님이 신발을 건져 올렸습니다.

원님은 마을 처녀들을 모두 불러 신발을 신겨 보게 했습니다.
팥쥐도 신어 보았지만 발에 들어가지 않았습니다.
마지막으로 콩쥐가 신어 보니 꼭 맞았습니다.
원님은 콩쥐를 아내로 맞아들였습니다.

새어머니와 팥쥐는 화가 나서 콩쥐를 연못에 밀어 넣었습니다.
그런데 이듬해 봄, 연못에 예쁜 연꽃이 피어났습니다.
원님이 그 꽃을 꺾어 방에 두었더니, 꽃잎 사이에서 콩쥐가 다시 나왔습니다.

새어머니와 팥쥐는 부끄러워 마을을 떠났고, 콩쥐는 원님과 오래오래 행복하게 살았습니다.
착한 마음은 결국 이긴다는 이야기입니다.
오늘도 좋은 하루 보내십시오."""

HELLO = [
    ("hello-ko", "ko-KR-SunHiNeural", "오늘도 건강하세요."),
    ("hello-en", "en-US-AriaNeural", "Stay healthy today."),
    ("hello-zh", "zh-CN-XiaoxiaoNeural", "祝您今天也健康。"),
    ("hello-ja", "ja-JP-NanamiNeural", "今日もお元気で。"),
]


async def gen(path, voice, text, rate="-5%", pitch="+0Hz"):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await c.save(path)


def dur(path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "default=nw=1:nk=1", path], capture_output=True, text=True)
        return float(out.stdout.strip())
    except Exception:
        return 0.0


# 시는 연(聯) 단위로 따로 읽혀 사이에 여백(0.9초)을 둡니다 — 한 번에 읽히면 연 구분이 사라집니다.
POEM_STANZAS = [
    "죽는 날까지 하늘을 우러러,\n한 점 부끄럼이 없기를.\n잎새에 이는 바람에도\n나는 괴로워했다.",
    "별을 노래하는 마음으로\n모든 죽어가는 것을 사랑해야지.\n그리고 나한테 주어진 길을\n걸어가야겠다.",
    "오늘 밤에도, 별이 바람에 스치운다.",
]
POEM_GAP = 0.9  # 연과 연 사이 침묵(초)


async def make_poem(path, voice="ko-KR-SunHiNeural", rate="-18%", pitch="-2Hz"):
    """연 단위로 읽어 침묵을 끼워 붙입니다(ffmpeg)."""
    tmpdir = os.path.join(AUDIO, ".poem_parts")
    os.makedirs(tmpdir, exist_ok=True)
    parts = []
    for i, text in enumerate(POEM_STANZAS, 1):
        p = os.path.join(tmpdir, f"part{i}.mp3")
        await gen(p, voice, text, rate, pitch)
        parts.append(p)
    sil = os.path.join(tmpdir, "gap.mp3")
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i",
                    f"anullsrc=r=24000:cl=mono", "-t", str(POEM_GAP), "-q:a", "9", sil],
                   capture_output=True)
    seq = os.path.join(tmpdir, "list.txt")
    with open(seq, "w") as f:
        for i, p in enumerate(parts):
            f.write(f"file '{p}'\n")
            if i < len(parts) - 1:
                f.write(f"file '{sil}'\n")
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", seq,
                    "-c:a", "libmp3lame", "-b:a", "128k", path], capture_output=True)
    for p in parts + [sil, seq]:
        try:
            os.remove(p)
        except OSError:
            pass
    try:
        os.rmdir(tmpdir)
    except OSError:
        pass


async def main(date_str, only=None):
    jobs = [
        ("poem", os.path.join(AUDIO, f"{date_str}-poem.mp3"), "ko-KR-SunHiNeural", POEM, "-18%", "-2Hz"),
        ("story", os.path.join(AUDIO, f"{date_str}-story.mp3"), "ko-KR-SunHiNeural", STORY, "-8%", "+0Hz"),
    ]
    for name, voice, text in HELLO:
        jobs.append((name, os.path.join(AUDIO, f"{date_str}-{name}.mp3"), voice, text, "-8%", "+0Hz"))
    if only:
        jobs = [j for j in jobs if j[0] == only]

    for _name, path, voice, text, rate, pitch in jobs:
        if _name == "poem":
            await make_poem(path, voice, rate, pitch)
        else:
            await gen(path, voice, text, rate, pitch)
        print(f"  · {os.path.basename(path)}  {dur(path):.1f}초  ({os.path.getsize(path)/1024:.0f} KB)")


if __name__ == "__main__":
    date = sys.argv[1] if len(sys.argv) > 1 else "2026-12-17"
    # 두 번째 인자로 한 가지만 다시 뽑을 수 있습니다: poem · story · hello-ko …
    only = sys.argv[2] if len(sys.argv) > 2 else None
    asyncio.run(main(date, only))
