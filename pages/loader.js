/* S9 아우디 정비제원 — 한 페이지 로더 (2026-12-15) · s9aauto/bmw · s9aauto/benz 의 pages/loader.js 와 같은 방식
   아임웹 페이지 하나(예: s9a.co.kr/audi_select)에 아래 2줄만 두면, 주소의 ?series= 값으로 차종 번들을 골라 띄웁니다.
     <section id="s9-audi-page" data-token="(회원 토큰)"></section>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/loader.js"></script>
   · /audi_select?series=a4 → pages/a4.css + a4.js
     (?series=A4 · ?series=audi_a4 · ?series=a4_data · ?s=q5 · ?series=e-tron · ?series=q4e-tron_data · #tt 도 됨)
   · 시리즈가 없으면 이 페이지 안에 아우디 차종 선택 화면(select.css/select.js)을 띄움 → 카드를 누르면 같은 페이지에 ?series= 가 붙어 열림
   · 제원 화면의 "아우디 차종 선택" 버튼은 같은 페이지(?series= 없이)로 돌아옴
   수정 후: git push → https://purge.jsdelivr.net/gh/s9aauto/audi@main/pages/loader.js */
(function(){
  'use strict';
  var CDN = window.S9_AUDI_CDN || 'https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/';   // 로컬 테스트·버전 고정 시 window.S9_AUDI_CDN 으로 바꿀 수 있음
  // key = pages/<key>.css|js · root = 번들이 찾는 루트 id · alias = ?series= 로 받는 다른 표기 (정규화 뒤 비교)
  var SERIES = [
    { key:'a1',      root:'s9-audi-a1-page',      name:'A1',        alias:[] },
    { key:'a3',      root:'s9-audi-a3-page',      name:'A3',        alias:['s3','rs3'] },
    { key:'a4',      root:'s9-audi-a4-page',      name:'A4',        alias:['s4','rs4'] },
    { key:'a5',      root:'s9-audi-a5-page',      name:'A5',        alias:['s5','rs5'] },
    { key:'a6',      root:'s9-audi-a6-page',      name:'A6',        alias:['s6','rs6'] },
    { key:'a7',      root:'s9-audi-a7-page',      name:'A7',        alias:['s7','rs7'] },
    { key:'a8',      root:'s9-audi-a8-page',      name:'A8',        alias:['s8','a8l'] },
    { key:'q2',      root:'s9-audi-q2-page',      name:'Q2',        alias:['sq2'] },
    { key:'q3',      root:'s9-audi-q3-page',      name:'Q3',        alias:['rsq3'] },
    { key:'q5',      root:'s9-audi-q5-page',      name:'Q5',        alias:['sq5'] },
    { key:'q7',      root:'s9-audi-q7-page',      name:'Q7',        alias:['sq7'] },
    { key:'q8',      root:'s9-audi-q8-page',      name:'Q8',        alias:['sq8','rsq8'] },
    { key:'etron',   root:'s9-audi-etron-page',   name:'e-tron',    alias:['etron50','etron55','etronsportback','이트론'] },
    { key:'etrongt', root:'s9-audi-etrongt-page', name:'e-tron GT', alias:['rsetrongt','이트론gt','이트론지티'] },
    { key:'q4etron', root:'s9-audi-q4etron-page', name:'Q4 e-tron', alias:['q4','q4이트론'] },
    { key:'q8etron', root:'s9-audi-q8etron-page', name:'Q8 e-tron', alias:['sq8etron','q8이트론'] },
    { key:'q6etron', root:'s9-audi-q6etron-page', name:'Q6 e-tron', alias:['q6','sq6etron','sq6','q6이트론'] },
    { key:'a6etron', root:'s9-audi-a6etron-page', name:'A6 e-tron', alias:['s6etron','a6이트론'] },
    { key:'tt',      root:'s9-audi-tt-page',      name:'TT',        alias:['tts','ttrs'] },
    { key:'r8',      root:'s9-audi-r8-page',      name:'R8',        alias:[] }
  ];
  // 차종을 추가하면 여기에 한 줄 + pages/<key>.css|js + select.js 의 audiModels
  var BY = {}; SERIES.forEach(function(s){ BY[s.key]=s; (s.alias||[]).forEach(function(a){ BY[a]=s; }); });
  // 주소의 시리즈 값 정규화: 소문자 · audi_/아우디 접두어 제거 · _data 접미어 제거 · 영숫자(한글)만 (e-tron → etron, q4e-tron → q4etron)
  function norm(v){
    v=String(v||'').toLowerCase().trim();
    if(!v) return '';
    v=v.replace(/^(audi|아우디)[_\-\s]*/,'').replace(/[_\-\s]*data$/,'').replace(/[^a-z0-9가-힣]/g,'');
    return v;
  }
  function find(v){ var k=norm(v); if(!k) return null; return BY[k]||null; }
  function pick(){
    var q; try{ q=new URLSearchParams(location.search); }catch(e){ q=null; }
    var cand=[q&&q.get('series'), q&&q.get('s'), q&&q.get('model'), (location.hash||'').replace(/^#/,'')];
    for(var i=0;i<cand.length;i++){ var s=find(cand[i]); if(s) return s; }
    return null;
  }
  var cs=document.currentScript;
  var root=document.getElementById('s9-audi-page');
  if(!root){ root=document.createElement('section'); root.id='s9-audi-page'; (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(root, cs||null); }
  var cfg=pick();
  // 제원 화면의 "아우디 차종 선택" 버튼 → 같은 페이지(?series= 없이) = 선택 화면
  window.__s9SelectUrl=function(){ return location.pathname; };
  window.__s9SeriesUrl=function(key){ return location.pathname+'?series='+encodeURIComponent(key); };
  window.S9_AUDI_SERIES=SERIES;

  // ── 시리즈 없음: 차종 선택 화면 (pages/select.css + select.js) ──
  if(!cfg){
    var sl=document.createElement('link'); sl.rel='stylesheet'; sl.href=CDN+'select.css'; document.head.appendChild(sl);
    var ss=document.createElement('script'); ss.src=CDN+'select.js'; ss.async=false;
    ss.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">차종 선택 화면을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>'; };
    (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(ss, cs?cs.nextSibling:null);
    return;
  }

  // ── 차종 번들 불러오기 ──
  root.id=cfg.root;                                  // 번들이 찾는 루트 id (data-token 은 같은 요소에 그대로 남음)
  root.setAttribute('data-series', cfg.key);
  try{ document.title=document.title.replace(/^(아우디|Audi)[^|·-]*?(\s*)(?=[|·-]|$)/,function(_,a,sp){ return '아우디 '+cfg.name+' 정비제원'+sp; }); }catch(e){}
  var link=document.createElement('link'); link.rel='stylesheet'; link.href=CDN+cfg.key+'.css'; document.head.appendChild(link);
  var sc=document.createElement('script'); sc.src=CDN+cfg.key+'.js'; sc.async=false;
  sc.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">정비제원 페이지를 불러오지 못했습니다 ('+cfg.key+'). 잠시 후 다시 시도해 주세요.</div>'; };
  (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(sc, cs?cs.nextSibling:null);
})();
