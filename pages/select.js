/* S9 아우디 차종 선택 — 아임웹 audi_select 위젯(2026-09 제작, 261215 본) 그대로, 링크만 같은 페이지의 ?series=<key> 로 (2026-12-15)
   loader.js 가 ?series= 없는 주소에서 select.css 와 함께 불러옴. 단독으로도 됨:
     <section id="s9-audi-page"></section> + select.css + select.js
   · 카드 이미지·연식·검색 보조어는 아래 audiModels 에서 고침 (image 가 비면 차체 실루엣 아이콘)
   · 차종을 추가하면 audiModels 한 줄 + loader.js 의 SERIES 한 줄 + pages/<key>.css|js
   수정 후: git push → https://purge.jsdelivr.net/gh/s9aauto/audi@main/pages/select.js (+ select.css) */
(function () {
  var host = document.getElementById("s9-audi-page");
  if (!host) { host = document.createElement("section"); host.id = "s9-audi-page"; var cs = document.currentScript; (cs && cs.parentNode ? cs.parentNode : document.body).insertBefore(host, cs || null); }
  var sel = document.createElement("section"); sel.id = "s9-audi-model-selector"; sel.innerHTML = "<div class=\"s9-wrap\">\n    <div class=\"s9-head\">\n      <div>\n        <p class=\"s9-eyebrow\"><span class=\"s9-stripe\"></span> AUDI LINEUP</p>\n        <h2 class=\"s9-title\">아우디 차종 선택</h2>\n        <p class=\"s9-sub\">\n          차종을 선택하면 해당 아우디 제원·정보 페이지로 이동합니다.\n        </p>\n      </div>\n\n      <div class=\"s9-search-box\">\n        <svg class=\"s9-search-ico\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\">\n          <circle cx=\"11\" cy=\"11\" r=\"7\" stroke=\"currentColor\" stroke-width=\"2\"/>\n          <path d=\"M20 20l-3.2-3.2\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n        </svg>\n        <input class=\"s9-search\" id=\"s9AudiSearch\" type=\"text\" autocomplete=\"off\"\n               aria-label=\"차종 검색\" placeholder=\"차종 검색  예: A6, Q5, e-tron\">\n        <button class=\"s9-clear\" id=\"s9AudiClear\" type=\"button\" aria-label=\"검색어 지우기\">✕</button>\n      </div>\n    </div>\n\n    <div class=\"s9-tabs\" id=\"s9AudiTabs\">\n      <button class=\"s9-tab active\" data-filter=\"all\">전체 <span class=\"s9-count\"></span></button>\n      <button class=\"s9-tab\" data-filter=\"a\">A 세단·스포트백 <span class=\"s9-count\"></span></button>\n      <button class=\"s9-tab\" data-filter=\"q\">Q SUV <span class=\"s9-count\"></span></button>\n      <button class=\"s9-tab\" data-filter=\"e\">전기 / e-tron <span class=\"s9-count\"></span></button>\n      <button class=\"s9-tab\" data-filter=\"s\">TT / R8 <span class=\"s9-count\"></span></button>\n    </div>\n\n    <div class=\"s9-resultline\" id=\"s9AudiResult\"></div>\n\n    <div class=\"s9-grid\" id=\"s9AudiGrid\"></div>\n\n    <div class=\"s9-empty\" id=\"s9AudiEmpty\">\n      <p>‘<b id=\"s9AudiEmptyKw\"></b>’에 대한 검색 결과가 없습니다.</p>\n      <button class=\"s9-reset\" id=\"s9AudiReset\" type=\"button\">검색 초기화</button>\n    </div>\n  </div>"; host.innerHTML = ""; host.appendChild(sel);

      /*
        ■ 국내 판매 기준 라인업 (아우디코리아 정식 수입분 + 효성물산·고진모터임포트 시절 포함)
          - year  : 국내 출시 시점 ~ 국내 판매 종료 시점. "현재" 가 없으면 단종 뱃지로 표시됨
          - type  : a(A 세단·스포트백) / q(Q SUV) / e(전기 e-tron) / s(TT·R8 스포츠)
          - body  : 이미지 없을 때 대체 아이콘 (sedan / hatch / coupe / suv / ev / evsuv / evsport / sport / roadster)
          - alias : 검색 보조어 (S·RS 파생, 한글 표기 등)
          - image : 아이엠웹에 업로드한 이미지 링크 (빈 값이면 아이콘 표시)
          - url   : (구) 차종별 제원 페이지 주소 — loader.js 로 띄울 때는 쓰지 않고 key 로 같은 페이지의 ?series=<key> 를 연다
          - key   : loader.js 의 SERIES 키 (pages/<key>.css|js)
        ■ S / RS / 스포트백 / 아반트 / 카브리올레 파생은 각 기본 차종 페이지에 포함
        ■ 「확인 필요」 표시 항목은 국내 도입 연도 팩트체크 후 수정
      */
      const audiModels = [
        /* ---- A 세단·스포트백 ---- */
        { name: "A1", year: "2015 - 2016", type: "a", body: "hatch", alias: "a1 스포트백 해치백 소형", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/f831fcecbed86.png", url: "https://s9a.co.kr/a1_data", key: "a1" },
        { name: "A3", year: "2008 - 현재", type: "a", body: "sedan", alias: "a3 s3 rs3 스포트백 세단 준중형", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/3c65ca4cd6ec1.png", url: "https://s9a.co.kr/a3_data", key: "a3" },
        { name: "A4", year: "1995 - 2025", type: "a", body: "sedan", alias: "a4 s4 rs4 아반트 세단 중형", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/654ecb7c0a997.png", url: "https://s9a.co.kr/a4_data", key: "a4" },      /* 확인 필요: 효성 시절 B5 도입 연도 */
        { name: "A5", year: "2008 - 현재", type: "a", body: "coupe", alias: "a5 s5 rs5 스포트백 쿠페 카브리올레", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/8933a7c11c318.png", url: "https://s9a.co.kr/a5_data", key: "a5" }, /* 확인 필요: 8T 쿠페 국내 첫 출시 연도 */
        { name: "A6", year: "1995 - 현재", type: "a", body: "sedan", alias: "a6 s6 rs6 아반트 세단 준대형", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/5e85dc7994852.png", url: "https://s9a.co.kr/a6_data", key: "a6" },     /* 확인 필요: 효성 시절 C4 도입 연도 */
        { name: "A7", year: "2011 - 2025", type: "a", body: "coupe", alias: "a7 s7 rs7 스포트백", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/e5e06692b6327.png", url: "https://s9a.co.kr/a7_data", key: "a7" },              /* 확인 필요: 국내 판매 종료 시점 */
        { name: "A8", year: "1996 - 현재", type: "a", body: "sedan", alias: "a8 s8 l 롱 플래그십 세단", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/20c10a3deb26c.png", url: "https://s9a.co.kr/a8_data", key: "a8" },         /* 확인 필요: 효성 시절 D2 도입 연도 */

        /* ---- Q SUV ---- */
        { name: "Q2", year: "2020 - 2026", type: "q", body: "suv", alias: "q2 sq2 소형 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/17d053bd3375e.png", url: "https://s9a.co.kr/q2_data", key: "q2" },                  /* 확인 필요: 국내 판매 종료 시점 */
        { name: "Q3", year: "2012 - 현재", type: "q", body: "suv", alias: "q3 rsq3 스포트백 준중형 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/66a7a90bd4ad5.png", url: "https://s9a.co.kr/q3_data", key: "q3" },
        { name: "Q5", year: "2009 - 현재", type: "q", body: "suv", alias: "q5 sq5 스포트백 중형 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/338ecfee84e50.png", url: "https://s9a.co.kr/q5_data", key: "q5" },          /* 확인 필요: 8R 국내 첫 출시 연도 */
        { name: "Q7", year: "2006 - 현재", type: "q", body: "suv", alias: "q7 sq7 대형 suv 7인승", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/e460c65a09998.png", url: "https://s9a.co.kr/q7_data", key: "q7" },              /* 확인 필요: 4L 국내 첫 출시 연도 */
        { name: "Q8", year: "2020 - 현재", type: "q", body: "suv", alias: "q8 sq8 rsq8 쿠페 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/f58b8db89951c.png", url: "https://s9a.co.kr/q8_data", key: "q8" },

        /* ---- 전기 e-tron ---- */
        { name: "e-tron", year: "2020 - 2023", type: "e", body: "evsuv", alias: "e-tron etron 이트론 55 스포트백 전기 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/55d88edcce81e.png", url: "https://s9a.co.kr/e-tron_data", key: "etron" },
        { name: "e-tron GT", year: "2021 - 현재", type: "e", body: "evsport", alias: "e-tron etron 이트론 gt rs 전기 세단", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/3b2eb2dd5034b.png", url: "https://s9a.co.kr/e-trongt_data", key: "etrongt" },
        { name: "Q4 e-tron", year: "2022 - 현재", type: "e", body: "evsuv", alias: "q4 e-tron etron 이트론 스포트백 전기 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/4fdeed38db1f3.png", url: "https://s9a.co.kr/q4e-tron_data", key: "q4etron" },
        { name: "Q8 e-tron", year: "2023 - 2025", type: "e", body: "evsuv", alias: "q8 e-tron etron 이트론 sq8 스포트백 전기 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/148bb2b649dc6.png", url: "https://s9a.co.kr/q8e-tron_data", key: "q8etron" }, /* 확인 필요: 국내 판매 종료 시점 */
        { name: "Q6 e-tron", year: "2025 - 현재", type: "e", body: "evsuv", alias: "q6 e-tron etron 이트론 sq6 스포트백 ppe 전기 suv", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/ea329b3f63a8d.png", url: "https://s9a.co.kr/q6e-tron_data", key: "q6etron" },
        { name: "A6 e-tron", year: "2025 - 현재", type: "e", body: "ev", alias: "a6 e-tron etron 이트론 s6 스포트백 ppe 전기 세단", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/cd5059bd77c79.png", url: "https://s9a.co.kr/a6e-tron_data", key: "a6etron" },

        /* ---- TT / R8 ---- */
        { name: "TT", year: "2007 - 2023", type: "s", body: "coupe", alias: "tt tts ttrs 쿠페 로드스터 스포츠", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/516af1d320025.png", url: "https://s9a.co.kr/tt_data", key: "tt" },      /* 확인 필요: 1세대(8N) 고진모터임포트 판매분 포함 시 2000 */
        { name: "R8", year: "2008 - 2024", type: "s", body: "sport", alias: "r8 v8 v10 스파이더 슈퍼카 스포츠", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/17ebd9362c086.png", url: "https://s9a.co.kr/r8_data", key: "r8" }     /* 확인 필요: 국내 첫 출시·판매 종료 연도 */
        /* 제외: Q9(2026년 국내 출시 예정, 미출시) / A2·A4 allroad·RS 전용 모델 / 스포트백·아반트 파생은 기본 차종에 포함 */
      ];

      const grid = sel.querySelector("#s9AudiGrid");
      const search = sel.querySelector("#s9AudiSearch");
      const clearBtn = sel.querySelector("#s9AudiClear");
      const tabs = sel.querySelectorAll("#s9AudiTabs .s9-tab");
      const empty = sel.querySelector("#s9AudiEmpty");
      const emptyKw = sel.querySelector("#s9AudiEmptyKw");
      const resetBtn = sel.querySelector("#s9AudiReset");
      const resultLine = sel.querySelector("#s9AudiResult");

      let currentFilter = "all";

      function esc(value) {
        return String(value || "")
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
      }

      function isDiscontinued(year) {
        return !/현재|concept|custom/i.test(year);
      }

      function getTypeLabel(type) {
        if (type === "q") return "SUV";
        if (type === "e") return "EV";
        if (type === "s") return "SPORT";
        return "A LINE";
      }

      function carSvg(body) {
        const common = `
          <circle cx="38" cy="66" r="9" fill="#111827"/>
          <circle cx="104" cy="66" r="9" fill="#111827"/>
          <circle cx="38" cy="66" r="4" fill="#ffffff"/>
          <circle cx="104" cy="66" r="4" fill="#ffffff"/>
          <path d="M23 66H13c-3 0-5-2-5-5v-9c0-3 2-5 5-5h8" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
          <path d="M119 47h8c3 0 5 2 5 5v9c0 3-2 5-5 5h-9" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
        `;
        const shapes = {
          suv: `<path d="M18 47c8-16 22-24 43-24h26c17 0 29 8 37 24" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M24 47h94c8 0 15 7 15 15v4H9v-4c0-8 7-15 15-15z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M51 28v19M84 28v19" stroke="#111827" stroke-width="3"/>`,
          sedan: `<path d="M22 49c10-14 25-21 44-21h14c17 0 29 7 39 21" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M19 49h101c8 0 14 6 14 14v3H8v-3c0-8 5-14 11-14z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M60 31v18M87 31v18" stroke="#111827" stroke-width="3"/>`,
          coupe: `<path d="M24 51c15-16 33-23 56-21 17 1 31 8 41 21" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M17 51h103c8 0 14 5 14 12v3H8v-3c0-7 4-12 9-12z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M73 32v19" stroke="#111827" stroke-width="3"/>`,
          hatch: `<path d="M24 48c8-15 21-22 39-22h18c18 0 31 8 39 22" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M18 48h102c8 0 14 6 14 14v4H8v-4c0-8 5-14 10-14z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M55 29v19M82 29v19" stroke="#111827" stroke-width="3"/>`,
          roadster: `<path d="M28 52c14-13 27-18 44-18h12c12 0 23 6 34 18" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M17 52h103c8 0 14 5 14 12v2H8v-2c0-7 4-12 9-12z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M73 36v16" stroke="#111827" stroke-width="3"/>`,
          sport: `<path d="M30 53c12-13 27-19 46-19h10c14 0 26 6 36 19" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M14 53h108c8 0 13 5 13 11v2H8v-2c0-6 3-11 6-11z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M80 36v17" stroke="#111827" stroke-width="3"/>`,
          ev: `<path d="M25 48c9-15 22-22 40-22h16c18 0 31 8 39 22" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M18 48h102c8 0 14 6 14 14v4H8v-4c0-8 5-14 10-14z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M68 34l-8 14h10l-5 13 15-19H69l6-8z" fill="#111827"/>`,
          evsuv: `<path d="M18 47c8-16 22-24 43-24h26c17 0 29 8 37 24" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M24 47h94c8 0 15 7 15 15v4H9v-4c0-8 7-15 15-15z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M72 31l-9 15h11l-6 14 17-21H74l7-8z" fill="#111827"/>`,
          evsport: `<path d="M23 52c16-17 35-24 58-22 17 1 30 8 41 22" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M17 52h103c8 0 14 5 14 12v2H8v-2c0-7 4-12 9-12z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M70 36l-7 12h9l-5 12 14-18H70l5-6z" fill="#111827"/>`
        };
        return `<svg viewBox="0 0 142 82" role="img" aria-label="car icon">${shapes[body] || shapes.sedan}${common}</svg>`;
      }

      function renderVehicle(item) {
        if (item.image && item.image.trim() !== "") {
          return `<img class="s9-img" src="${esc(item.image)}" alt="Audi ${esc(item.name)}" loading="lazy" data-body="${esc(item.body)}">`;
        }
        return carSvg(item.body);
      }

      function bindImageFallback() {
        grid.querySelectorAll(".s9-img").forEach(function (img) {
          img.addEventListener("error", function () {
            const body = img.getAttribute("data-body") || "sedan";
            img.parentElement.innerHTML = carSvg(body);
          });
        });
      }

      // 탭별 개수 표시
      function setTabCounts() {
        tabs.forEach(function (tab) {
          const f = tab.getAttribute("data-filter");
          const n = f === "all" ? audiModels.length : audiModels.filter(function (m) { return m.type === f; }).length;
          const span = tab.querySelector(".s9-count");
          if (span) span.textContent = n;
        });
      }

      function render() {
        const keyword = search.value.trim().toLowerCase().replace(/\s+/g, " ");
        clearBtn.classList.toggle("show", keyword.length > 0);

        const filtered = audiModels.filter(function (item) {
          const matchFilter = currentFilter === "all" || item.type === currentFilter;
          const haystack = [
            item.name,
            item.name.replace(/[-\s]/g, ""),   // "etron", "q4etron" 처럼 붙여 써도 검색
            item.alias || "",
            item.year,
            getTypeLabel(item.type)
          ].join(" ").toLowerCase();
          const matchSearch = haystack.includes(keyword) || haystack.includes(keyword.replace(/[-\s]/g, ""));
          return matchFilter && matchSearch;
        });

        grid.innerHTML = filtered.map(function (item, i) {
          const disc = isDiscontinued(item.year);
          return `
            <a class="s9-card" href="${esc(window.__s9SeriesUrl ? window.__s9SeriesUrl(item.key) : item.url)}" data-type="${esc(item.type)}" aria-label="아우디 ${esc(item.name)} 정보 보기" style="animation-delay:${Math.min(i * 24, 240)}ms">
              <span class="s9-badge${disc ? " disc" : ""}">${esc(getTypeLabel(item.type))}</span>
              <span class="s9-arrow" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
              <div class="s9-icon">${renderVehicle(item)}</div>
              <div class="s9-model">${esc(item.name)}</div>
              <div class="s9-year">${esc(item.year)}</div>
            </a>`;
        }).join("");

        bindImageFallback();

        const hasResult = filtered.length > 0;
        empty.style.display = hasResult ? "none" : "block";
        if (!hasResult) emptyKw.textContent = search.value.trim() || "(검색어 없음)";

        resultLine.innerHTML = hasResult ? `총 <b>${filtered.length}</b>개 차종` : "";
      }

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          tabs.forEach(function (t) { t.classList.remove("active"); });
          tab.classList.add("active");
          currentFilter = tab.getAttribute("data-filter");
          render();
        });
      });

      search.addEventListener("input", render);

      clearBtn.addEventListener("click", function () {
        search.value = "";
        search.focus();
        render();
      });

      resetBtn.addEventListener("click", function () {
        search.value = "";
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tabs[0].classList.add("active");
        currentFilter = "all";
        render();
        search.focus();
      });

      setTabCounts();
      render();
    
})();
