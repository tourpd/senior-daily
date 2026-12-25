#!/usr/bin/env python3
"""새 호에 들어갈 도표(PNG)를 원고 값만으로 그립니다. (Pretendard · 헤드리스 크롬)

   날마다 그림 프로그램을 새로 쓰지 않고, tools/compose_issue.py 가 넘겨 준
   카드 목록을 같은 틀에 넣어 한 번에 찍습니다. 직접 실행하지 않습니다.
"""
import html, json, os, subprocess, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "assets", "fonts", "PretendardVariable.woff2")
COLORS = ["#E2553D", "#2E5E46", "#C27A12", "#2B5C8A", "#A8452C"]

CSS = """
@font-face{font-family:P;src:url('file://%s') format('woff2');font-weight:45 920}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:P,'Noto Sans CJK KR',sans-serif;color:#2B2622;word-break:keep-all;overflow-wrap:anywhere}
.g{width:1080px;padding:38px 48px 42px;background:#FFF8EA}
.badge{display:inline-block;background:var(--c);color:#fff;font-weight:700;font-size:23px;padding:7px 20px;border-radius:99px}
h1{font-size:46px;font-weight:850;letter-spacing:-1px;line-height:1.2;margin-top:14px}
.sub{font-size:25px;color:#6B625A;margin-top:8px;line-height:1.4}
hr{border:0;border-top:2px solid #EBDDC2;margin:20px 0 26px}
.row{display:grid;gap:20px}
.card{background:#fff;border:2px solid #EFE2C9;border-radius:22px;padding:22px 22px 24px}
.n{display:inline-flex;min-width:46px;height:46px;padding:0 13px;border-radius:23px;background:var(--k);color:#fff;font-weight:800;font-size:25px;align-items:center;justify-content:center}
.t{font-size:29px;font-weight:800;line-height:1.28;margin-top:14px;letter-spacing:-.5px}
.d{font-size:23px;color:#5E564F;line-height:1.45;margin-top:10px}
.tag{font-size:23px;font-weight:700;color:var(--k);margin-left:12px}
.quote{background:#fff;border:3px solid #2E5E46;border-radius:24px;padding:30px 36px;font-size:36px;font-weight:700;line-height:1.4}
.quote p{font-size:26px;font-weight:500;color:#5E564F;margin-top:14px}
.night{background:linear-gradient(#18294A,#3D5578);color:#fff}
.night .sub,.night .d{color:#DCE4F0}.night h1{font-size:58px}
.night .verse{font-size:34px;line-height:1.6;margin-top:26px;white-space:pre-line}
.line{display:grid;position:relative}
.line:before{content:'';position:absolute;left:8%%;right:8%%;top:66px;border-top:5px solid #E2553D}
.ev{text-align:center;padding:0 10px}.ev .n{border-radius:12px}
.dot{width:30px;height:30px;border-radius:50%%;background:var(--k);border:5px solid #FFF8EA;margin:8px auto 14px;position:relative}
""" % FONT


def e(s):
    return html.escape(str(s or ""), quote=True)


def head(g):
    return ('<span class="badge">%s</span><h1>%s</h1><p class="sub">%s</p>'
            % (e(g["badge"]), e(g["title"]), e(g.get("sub"))))


def markup(i, g):
    kind = g["kind"]
    cls = "g night" if kind == "poem" else "g"
    out = ['<section class="%s" id="g%d" style="--c:%s">' % (cls, i, g.get("color", COLORS[0])), head(g)]
    if kind == "poem":
        out.append('<p class="verse">%s</p>' % e(g["verse"]))
    elif kind == "quote":
        out.append('<hr><div class="quote">“%s”<p>%s</p></div>' % (e(g["en"]), e(g["ko"])))
    else:
        items = g["items"]
        cols = g.get("cols", len(items))
        out.append('<hr><div class="%s" style="grid-template-columns:repeat(%d,1fr)">'
                   % ("line" if kind == "timeline" else "row", cols))
        for k, it in enumerate(items):
            color = COLORS[k % len(COLORS)]
            lines = "".join("<div>%s</div>" % e(x) for x in it.get("lines", []))
            if kind == "timeline":
                out.append('<div class="ev" style="--k:%s"><span class="n">%s</span><div class="dot"></div>'
                           '<p class="t">%s</p><div class="d">%s</div></div>' % (color, e(it["n"]), e(it["title"]), lines))
            else:
                tag = '<span class="tag">%s</span>' % e(it["tag"]) if it.get("tag") else ""
                out.append('<div class="card" style="--k:%s"><span class="n">%s</span>%s<p class="t">%s</p>'
                           '<div class="d">%s</div></div>' % (color, e(it.get("n", k + 1)), tag, e(it["title"]), lines))
        out.append("</div>")
    out.append("</section>")
    return "".join(out)


NODE = """
const {chromium}=require('playwright');
(async()=>{const [,,page,jobs]=process.argv;const J=JSON.parse(require('fs').readFileSync(jobs));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:900}});
await p.goto('file://'+page);await p.evaluate(()=>document.fonts.load('800 30px P','가').then(()=>document.fonts.ready));
if(!await p.evaluate(()=>[...document.fonts].some(f=>f.status==='loaded')))throw Error('Pretendard 글꼴을 읽지 못했습니다');
const over=await p.evaluate(()=>[...document.querySelectorAll('.g *')].filter(x=>x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline').map(x=>x.textContent.slice(0,40)));
if(over.length)throw Error('글자가 칸을 넘었습니다: '+over.join(' / '));
for(let i=0;i<J.length;i++)await p.locator('#g'+i).screenshot({path:J[i]});
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
"""


def render(graphics):
    """graphics: [{path, kind, badge, title, ...}] → {path: (가로, 세로)}"""
    with tempfile.TemporaryDirectory() as tmp:
        page, jobs, js = (os.path.join(tmp, n) for n in ("p.html", "j.json", "r.js"))
        with open(page, "w", encoding="utf-8") as f:
            f.write('<!doctype html><meta charset="utf-8"><style>%s</style>%s'
                    % (CSS, "".join(markup(i, g) for i, g in enumerate(graphics))))
        with open(jobs, "w", encoding="utf-8") as f:
            json.dump([os.path.join(ROOT, g["path"]) for g in graphics], f)
        with open(js, "w", encoding="utf-8") as f:
            f.write(NODE)
        r = subprocess.run(["node", js, page, jobs], capture_output=True, text=True)
        if r.returncode:
            raise SystemExit("  ! 도표를 그리지 못했습니다: " + r.stderr.strip())
    sizes = {}
    for g in graphics:
        p = os.path.join(ROOT, g["path"])
        im = Image.open(p).convert("RGB")
        im.quantize(128, dither=Image.Dither.NONE).save(p, optimize=True)
        sizes[g["path"]] = im.size
    return sizes
