#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
S9 아우디 정비제원 페이지 → jsDelivr 로더용 분리 (pages/<key>.css + pages/<key>.js)
  (s9aauto/bmw · s9aauto/benz 의 tools/split_loader.py 와 같은 방식 · 아우디 루트 id s9-audi-…-page 용)

  입력: 빌더가 만든 단일 HTML (예: audi_a4_supabase_token_260926.html
        — <section id="s9-audi-a4-page"><style>…</style>마크업<script>…</script></section>)
  출력: pages/a4.css  (섹션 안의 <style> 내용 그대로)
        pages/a4.js   (마크업을 루트에 넣는 래퍼 + 원본 스크립트)
          · key 는 루트 id 의 가운데 (s9-audi-<key>-page) — a1 a3 a4 a5 a6 a7 a8 q2 q3 q5 q7 q8 tt r8
            etron etrongt q4etron q8etron q6etron a6etron  (파일명의 하이픈 e-tron 과 달리 키에는 하이픈 없음)
          · 회원 토큰은 파일에 넣지 않고 루트의 data-token 에서 읽음 (토큰 리터럴 "S9test-…" 치환)
          · '아우디 차종 선택' 버튼 주소(selectUrl)는 loader.js 가 주는 window.__s9SelectUrl() 우선 (없으면 원본 주소)

  아임웹 코드 위젯 (차종별 페이지로 쓸 때):
    <section id="s9-audi-a4-page" data-token="(회원 토큰)"></section>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.css">
    <script src="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.js"></script>

  사용: python3 tools/split_loader.py dist/audi_*_supabase_token_*.html      (출력 폴더 기본 pages/)
        python3 tools/split_loader.py --out pages dist/audi_a4_supabase_token_260926.html
"""
import sys, os, re, json, datetime

TOKEN_RE  = re.compile(r'''(['"])S9test-[A-Za-z0-9_-]+\1''')          # 회원 토큰 리터럴 → 런타임 조회로 치환
SELECT_RE = re.compile(r'''selectUrl:\s*(['"])([^'"]*)\1''')           # S9_PAGE.selectUrl → 로더가 주는 주소 우선
ROOT_RE   = re.compile(r'<section id="(s9-audi-([a-z0-9]+)-page)">')
NAME_RE   = re.compile(r'^audi_([a-z0-9_\-]+?)_supabase_token_(\d{6}(?:_v\d+|[a-z])?)\.html$', re.I)
REPO_CDN  = 'https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/'


def split(html_path, out_dir):
    t = open(html_path, encoding='utf-8').read().replace('\r\n', '\n')
    m = ROOT_RE.search(t)
    if not m:
        raise SystemExit('루트 <section id="s9-audi-…-page"> 를 찾지 못함: ' + html_path)
    root_id, key = m.group(1), m.group(2); sec_start = m.end()
    sec_end = t.rfind('</section>')
    body = t[sec_start:sec_end]
    sm = re.search(r'<style>(.*?)</style>', body, flags=re.S)
    if not sm:
        raise SystemExit('<style> 없음: ' + html_path)
    css = sm.group(1).strip('\n')
    rest = body[sm.end():]
    js_start = rest.find('<script>'); js_end = rest.rfind('</script>')
    if js_start < 0 or js_end < 0:
        raise SystemExit('<script> 없음: ' + html_path)
    markup = rest[:js_start].strip()
    script = rest[js_start + len('<script>'):js_end]
    if '<script' in rest[js_end:] or rest[:js_start].count('<script') or markup.count('<script'):
        raise SystemExit('스크립트 블록이 하나가 아님: ' + html_path)
    n_tok = len(TOKEN_RE.findall(script))
    script = TOKEN_RE.sub('(window.__s9Token ? window.__s9Token() : "")', script)
    n_sel = len(SELECT_RE.findall(script))
    script = SELECT_RE.sub(lambda mm: 'selectUrl: (window.__s9SelectUrl ? window.__s9SelectUrl() : %s)' % json.dumps(mm.group(2)), script)
    base = os.path.basename(html_path)
    nm = NAME_RE.match(base)
    build = nm.group(2) if nm else ''
    today = datetime.date.today().strftime('%Y-%m-%d')
    head = ('/* S9 아우디 정비제원 페이지 — %s (jsDelivr 로더용 · 원본 %s · 분리 %s)\n'
            '   아임웹 코드 위젯: <section id="%s" data-token="(회원 토큰)"></section> + 같은 이름의 .css 링크 + 이 파일\n'
            '   회원 토큰은 이 파일에 없음 — 루트 요소의 data-token(또는 window.S9_MEMBER_TOKEN)에서 읽는다 (토큰 리터럴 %d곳 치환)\n'
            '   수정은 원본 HTML에서 → tools/split_loader.py → push → https://purge.jsdelivr.net/gh/s9aauto/audi@main/pages/%s.js */\n'
            % (key, base, today, root_id, n_tok, key))
    wrapper = ('(function(){\n'
               "  var ID=%s; var root=document.getElementById(ID);\n"
               "  if(!root){ root=document.createElement('section'); root.id=ID; var cs=document.currentScript; (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(root, cs||null); }\n"
               "  root.classList.add('s9-audi-page');\n"
               "  if(!root.getAttribute('data-s9-ready')){ root.innerHTML=%s; root.setAttribute('data-s9-ready','1'); }\n"
               "  window.__s9Token=function(){ return (root.getAttribute('data-token')||window.S9_MEMBER_TOKEN||'').trim(); };\n"
               "  if(!window.__s9Token()) console.warn('[S9] 회원 토큰이 없습니다 — <section id=\"'+ID+'\" data-token=\"…\"> 에 넣어 주세요');\n"
               '})();\n' % (json.dumps(root_id), json.dumps(markup, ensure_ascii=False)))
    os.makedirs(out_dir, exist_ok=True)
    css_path = os.path.join(out_dir, key + '.css'); js_path = os.path.join(out_dir, key + '.js')
    open(css_path, 'w', encoding='utf-8', newline='\n').write('/* S9 아우디 정비제원 페이지 — %s (원본 %s · 분리 %s) */\n' % (key, base, today) + css + '\n')
    open(js_path, 'w', encoding='utf-8', newline='\n').write(head + wrapper + script.strip('\n') + '\n')
    return key, root_id, build, len(css), len(script), n_tok, n_sel


def main(argv):
    out = 'pages'; files = []
    i = 0
    while i < len(argv):
        if argv[i] == '--out': out = argv[i + 1]; i += 2
        else: files.append(argv[i]); i += 1
    if not files:
        print(__doc__); return 1
    rows = []
    for f in sorted(files):
        rows.append(split(f, out))
    for key, rid, build, c, j, n, s in rows:
        print('%-9s %-24s %-10s css %6d  js %7d  token %d  selectUrl %d' % (key, rid, build, c, j, n, s))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
