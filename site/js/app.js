/* 화면 그리기와 동작. 내용은 data.js에서 불러온다. */
(function(){
  "use strict";

  /* ── 작은 도구 ── */
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  var state = { kind:"견적문의", part:"roof", step:1, casePart:"all", caseType:"all", caseVt:"all", caseShow:20, newsGrp:"all", newsShow:10, pressYear:"all", pressShow:10, certKind:"tm", faq:"전체", faqOpen:-1 };
  var VID = "https://www.youtube.com/watch?v=b615Dmhrm4k";
  var PROJ = "2027년 외벽 균열 보수 및 재도장 공사를 계획 중인 단지의 신청을 받아, 50개 단지를 선정해 에어레카 1차 서비스를 무료로 제공합니다.";
  var PROJ_SRC = '2026년 11월 19일 에어레카 출범식에서 공개되었습니다.';
  var animPick = false;
  var pbandClosed = false;
  try { pbandClosed = sessionStorage.getItem("pentech-pband") === "1"; } catch(e) {}
  /* 사진: 데이터 주소로 내장 */
  var PICKPH = {
    roof:["list_01_example_03","list_01_example_01","list_01_example_04"],
    wall:["list_02_example_01","list_02_example_04","list_02_example_06"],
    floor:["list_03_example_01","list_03_example_04","list_04_example_01"]
  };
  var METHPH = {
    "루프가드":["list_01_example_03","list_01_example_04"],
    "폴리우레아":["list_05_example_01","list_05_example_02"],
    "월터가드":["list_02_example_01","list_02_example_04"],
    "펜터가드":["list_03_example_01","list_03_example_04"],
    "로드가드":["list_04_example_01"]
  };
  /* 같은 현장의 공정 사진 쌍(월터가드, 로드가드) */
  var BA = {
    "월터가드":{ before:"list_02_step_01", after:"list_02_step_04", afterLabel:"시공 중", bAlt:"월터가드 시공 전, 얼룩이 진 외벽", aAlt:"월터가드 시공 중, 일부가 흰색으로 도장된 외벽" },
    "로드가드":{ before:"list_04_step_06", after:"list_04_step_10", afterLabel:"시공 후", bAlt:"로드가드 시공 전, 회색 보행로", aAlt:"로드가드 시공 후, 붉은색으로 포장된 보행로" }
  };
  function baHTML(name){
    var p = BA[name]; if(!p) return "";
    return '<figure class="ba"><div><p class="batag">시공 전</p>' + photo(p.before, p.bAlt) + '</div><div><p class="batag after">' + p.afterLabel + '</p>' + photo(p.after, p.aAlt) + '</div>' +
      '<figcaption class="phsrc">같은 현장의 공정 사진</figcaption></figure>';
  }
  function photo(key, alt){ return '<img src="' + "images/" + key + ".webp" + '" alt="' + esc(alt) + '" loading="lazy">'; }

  /* 아이콘 */
  var ICONS = {
    phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>',
    play:'<circle cx="12" cy="12" r="10"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    shield:'<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    pin:'<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  function ico(n){ return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[n] + '</svg>'; }

  /* 부위를 사진으로 고르는 부품: attr은 클릭 때 읽는 data 속성 이름 */
  function pickHTML(attr, selected, items, cls){
    return '<div class="pick' + (cls ? " " + cls : "") + '" role="group" aria-label="부위 선택">' + items.map(function(x){
      var p = PICKPH[x.key];
      return '<button type="button" class="pk" ' + attr + '="' + x.key + '" aria-pressed="' + (selected===x.key) + '">' +
        '<span class="pimg">' + photo(p[0], "") + '</span>' +
        '<span class="pthumbs">' + photo(p[1], "") + photo(p[2], "") + '</span>' +
        '<span class="t"><span class="pn">' + x.name + '</span><span class="pc">' + x.sub + '</span></span></button>';
    }).join("") + '</div>';
  }
  var STEP_CLS = ["s1","s2","s3","s4","s5","s6","s7"];

  /* 7공정 색견본 칩: 칩을 누르면 그 공정의 설명이 열린다 */
  function chipsHTML(){
    var chips = STEPS.map(function(s, i){
      return '<li style="--i:' + i + '"><button type="button" data-step="' + s.n + '" aria-pressed="' + (state.step===s.n) + '"><span class="sw ' + STEP_CLS[i] + '"></span><span class="lab"><span class="n">' + s.n + '</span><span class="nm">' + esc(s.name) + '</span></span></button></li>';
    }).join("");
    var cur = STEPS[state.step-1];
    return '<div data-steps-root><h3>지붕 방수 7공정, 루프가드</h3><p class="chip-note">공정마다 바르는 방수재의 색이 달라서, 전문가가 아니어도 공정이 진행되는 것을 눈으로 확인할 수 있습니다.</p>' +
      '<ol class="chips" style="margin-top:14px">' + chips + '</ol>' +
      '<p class="chip-desc" aria-live="polite"><strong>' + cur.n + '공정 ' + esc(cur.name) + '.</strong> ' + esc(cur.desc) + '</p></div>';
  }
  function selectStep(n){
    state.step = n;
    var cur = STEPS[n-1];
    document.querySelectorAll("[data-steps-root]").forEach(function(root){
      root.querySelectorAll(".chips button").forEach(function(b){ b.setAttribute("aria-pressed", String(Number(b.dataset.step) === n)); });
      var d = root.querySelector(".chip-desc"); if(d) d.innerHTML = "<strong>" + cur.n + "공정 " + esc(cur.name) + ".</strong> " + esc(cur.desc);
    });
  }

  function caseRow(c, i){
    var tg = c.tg ? esc(c.tg) + ', ' : "";
    return '<li class="case"' + (i !== undefined ? ' data-row="' + i + '"' : "") + '><div class="kind' + (c.type === "미확인" ? " un" : "") + '">' + (c.type === "미확인" ? "기타" : c.type) + '<span>' + PART_LABEL[c.part] + '</span>' +
      '<span class="vt' + (c.vt === "시공 전후" ? " ba" : "") + '">' + c.vt + '</span></div>' +
      '<div><span class="ttl">' + esc(c.title) + '</span><span class="cmeta">' + tg + c.d + ' 게시</span></div>' +
      '<a href="https://youtu.be/' + c.id + '" target="_blank" rel="noopener" data-vid="' + c.id + '" data-vtitle="' + esc(c.title) + '">' + ico("play") + '영상 보기<span class="sr">: ' + esc(c.title) + '</span></a></li>';
  }
  /* 특허와 인증: 종류별 증서 모음, 누르면 크게 보기 */
  function certList(){ return CERTS.filter(function(c){ return c.k === state.certKind; }); }
  function certHTML(){
    var tabs = CERT_KINDS.map(function(k){
      var n = CERTS.filter(function(c){ return c.k === k[0]; }).length;
      return '<button type="button" class="tab" data-ckind="' + k[0] + '" aria-pressed="' + (state.certKind===k[0]) + '">' + k[1] + '<span class="n">' + n + '</span></button>';
    }).join("");
    var items = certList().map(function(c, i){
      return '<li><button type="button" class="cert" data-cert="' + i + '" aria-label="' + esc(c.t) + ' 크게 보기"><img src="images/certs/' + c.n + '" alt="' + esc(c.t) + '" loading="lazy" decoding="async" width="595" height="842"><span class="cap">' + esc(c.t) + '</span></button></li>';
    }).join("");
    return '<div class="tabs compact" role="group" aria-label="증서 종류 선택"><span class="group-label">증서 종류</span>' + tabs + '</div><ul class="certgrid">' + items + '</ul>' +
      '';
  }
  /* 증서 크게 보기: 화면 위에 뜨는 창. Esc, 좌우 화살표로 조작 */
  var lb = { el:null, i:0, from:null };
  function lbShow(){
    var c = certList()[lb.i];
    lb.el.querySelector("img").src = "images/certs/" + c.n;
    lb.el.querySelector("img").alt = c.t;
    lb.el.querySelector(".lbcap").textContent = c.t + " (" + (lb.i + 1) + " / " + certList().length + ")";
  }
  function lbOpen(i, from){
    if(!lb.el){
      var d = document.createElement("div");
      d.className = "lb"; d.hidden = true; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","증서 크게 보기");
      d.innerHTML = '<div class="lbin"><img alt=""><p class="lbcap"></p><div class="lbbtn"><button type="button" class="btn line" data-lb="prev">이전 증서</button><button type="button" class="btn line" data-lb="next">다음 증서</button><button type="button" class="btn" data-lb="close">닫기</button></div></div>';
      document.body.appendChild(d); lb.el = d;
    }
    lb.i = i; lb.from = from; lbShow(); lb.el.hidden = false; document.body.classList.add("lbopen");
    lb.el.querySelector('[data-lb="close"]').focus();
  }
  function lbClose(){
    if(!lb.el || lb.el.hidden) return;
    lb.el.hidden = true; document.body.classList.remove("lbopen");
    if(lb.from && document.body.contains(lb.from)) lb.from.focus();
  }
  function lbStep(d){ var n = certList().length; lb.i = (lb.i + d + n) % n; lbShow(); }
  /* 영상 보기: 같은 화면 위에 창을 띄우고 유튜브 재생기를 넣는다. 누를 때만 재생기를 만들고, 닫으면 지운다 */
  var vb = { el:null, from:null };
  function vbOpen(id, title, from){
    if(!/^[\w-]{11}$/.test(id)) return false;
    if(!vb.el){
      var d = document.createElement("div");
      d.className = "lb vb"; d.hidden = true; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","영상 재생");
      d.innerHTML = '<div class="lbin vbin"><div class="vframe"></div><p class="lbcap"></p><div class="lbbtn"><a class="btn line" data-yt target="_blank" rel="noopener">유튜브에서 보기</a><button type="button" class="btn" data-vb="close">닫기</button></div></div>';
      document.body.appendChild(d); vb.el = d;
    }
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    f.title = title || "영상";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    var fr = vb.el.querySelector(".vframe"); fr.textContent = ""; fr.appendChild(f);
    vb.el.querySelector(".lbcap").textContent = title || "";
    vb.el.querySelector("[data-yt]").href = "https://youtu.be/" + id;
    vb.from = from; vb.el.hidden = false; document.body.classList.add("lbopen");
    vb.el.querySelector('[data-vb="close"]').focus();
    return true;
  }
  function vbClose(){
    if(!vb.el || vb.el.hidden) return;
    vb.el.querySelector(".vframe").textContent = "";
    vb.el.hidden = true; document.body.classList.remove("lbopen");
    if(vb.from && document.body.contains(vb.from)) vb.from.focus();
  }
  document.addEventListener("keydown", function(e){
    var box = (vb.el && !vb.el.hidden) ? vb.el : ((lb.el && !lb.el.hidden) ? lb.el : null);
    if(!box) return;
    if(e.key === "Escape"){ if(box === vb.el) vbClose(); else lbClose(); }
    else if(box === lb.el && e.key === "ArrowLeft"){ lbStep(-1); }
    else if(box === lb.el && e.key === "ArrowRight"){ lbStep(1); }
    else if(e.key === "Tab"){
      var b = box.querySelectorAll("button, a[href], iframe"), f = b[0], l = b[b.length - 1];
      if(e.shiftKey && document.activeElement === f){ e.preventDefault(); l.focus(); }
      else if(!e.shiftKey && document.activeElement === l){ e.preventDefault(); f.focus(); }
    }
  });

  /* 에어레카 영상, 회사 소식 영상 한 줄 */
  function vidRow(c, i, kind){
    return '<li class="case"' + (i !== undefined ? ' data-nrow="' + i + '"' : "") + '><div class="kind">' + kind + '</div>' +
      '<div><span class="ttl">' + esc(c.title) + '</span><span class="cmeta">' + (c.tg ? esc(c.tg) + ', ' : "") + c.d + ' 게시</span></div>' +
      '<a href="https://youtu.be/' + c.id + '" target="_blank" rel="noopener" data-vid="' + c.id + '" data-vtitle="' + esc(c.title) + '">' + ico("play") + '영상 보기<span class="sr">: ' + esc(c.title) + '</span></a></li>';
  }
  function newsHTML(){
    var cnt = function(g){ return NEWS.filter(function(n){ return n.g===g; }).length; };
    var tabs = '<button type="button" class="tab" data-ngrp="all" aria-pressed="' + (state.newsGrp==="all") + '">전체<span class="n">' + NEWS.length + '</span></button>' +
      NEWS_GRP.map(function(g){ return '<button type="button" class="tab" data-ngrp="' + g + '" aria-pressed="' + (state.newsGrp===g) + '">' + g + '<span class="n">' + cnt(g) + '</span></button>'; }).join("");
    var rows = NEWS.filter(function(n){ return state.newsGrp==="all" || n.g===state.newsGrp; });
    var shown = rows.slice(0, state.newsShow);
    return '<div class="tabs compact" role="group" aria-label="소식 종류 선택"><span class="group-label">소식 종류</span>' + tabs + '</div>' +
      '<p class="cnt" aria-live="polite">' + rows.length + '편<span>' + (rows.length > shown.length ? ', 최신순으로 ' + shown.length + '편을 보여 줍니다' : ', 최신순') + '</span></p>' +
      '<ul class="rows">' + shown.map(function(n, i){ return vidRow(n, i, n.g); }).join("") + '</ul>' +
      (rows.length > shown.length ? '<div class="morebox"><button type="button" class="btn line" data-nmore="' + shown.length + '">소식 ' + Math.min(10, rows.length - shown.length) + '편 더 보기</button></div>' : "");
  }
  function pressHTML(){
    var years = []; PRESS.forEach(function(p){ var y = p.d.slice(0, 4); if(years.indexOf(y) < 0) years.push(y); });
    var tabs = '<button type="button" class="tab" data-pyear="all" aria-pressed="' + (state.pressYear==="all") + '">전체<span class="n">' + PRESS.length + '</span></button>' +
      years.map(function(y){ var n = PRESS.filter(function(p){ return p.d.slice(0, 4)===y; }).length; return '<button type="button" class="tab" data-pyear="' + y + '" aria-pressed="' + (state.pressYear===y) + '">' + y + '년<span class="n">' + n + '</span></button>'; }).join("");
    var rows = PRESS.filter(function(p){ return state.pressYear==="all" || p.d.slice(0, 4)===state.pressYear; });
    var shown = rows.slice(0, state.pressShow);
    var list = shown.map(function(p, i){
      return '<li class="case" data-prow="' + i + '"><div class="kind' + (p.src ? "" : " un") + '">' + (p.src ? esc(p.src) : "언론보도") + '</div>' +
        '<div><span class="ttl">' + esc(p.t) + '</span><span class="cmeta">' + p.d + '</span></div>' +
        '<a href="' + p.u + '" target="_blank" rel="noopener">기사 보기<span class="sr">: ' + esc(p.t) + '</span><span class="ext">외부 이동</span></a></li>';
    }).join("");
    return '<div class="tabs compact" role="group" aria-label="연도 선택"><span class="group-label">연도</span>' + tabs + '</div>' +
      '<p class="cnt" aria-live="polite">' + rows.length + '건<span>' + (rows.length > shown.length ? ', 최신순으로 ' + shown.length + '건을 보여 줍니다' : ', 최신순') + '</span></p>' +
      '<ul class="rows">' + list + '</ul>' +
      (rows.length > shown.length ? '<div class="morebox"><button type="button" class="btn line" data-pmore="' + shown.length + '">기사 ' + Math.min(10, rows.length - shown.length) + '건 더 보기</button></div>' : "");
  }
  function bandHTML(){
    if(document.body.dataset.page === "home") return "";
    return '<section class="band"><div class="wrap"><h2>민원은 줄이고, 책임은 분명하게. 상담이 필요하신가요?</h2><a class="btn" href="inquiry.html">상담 신청</a></div></section>';
  }
  function compareTable(part){
    var rows = COMPARE[part].map(function(r){ return '<tr><td>' + esc(r.s) + '</td><td>' + esc(r.old) + '</td><td>' + esc(r.pen) + '</td></tr>'; }).join("");
    return '<div class="tbox"><table class="cmp-t"><thead><tr><th scope="col">상황</th><th scope="col">기존 방식의 한계</th><th scope="col">펜테크 공법</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* 결과지: 고른 증상에 맞는 공법과 기존 방식과의 차이 */
  function sheetHTML(){
    var sym = SYM.filter(function(x){ return x.key===state.part; })[0];
    var rows = COMPARE[state.part].slice(0, 2).map(function(r){
      return '<div class="vsbox o"><span class="t">' + esc(r.s) + '</span>' + esc(r.old) + '</div><div class="vsbox"><span class="t">&nbsp;</span>' + esc(r.pen) + '</div>';
    }).join("");
    var promo = state.part === "wall" ? '<div class="promo"><b>에어레카 프로젝트 50</b><p>' + PROJ + '</p><p class="src">' + PROJ_SRC + ' <a href="' + VID + '" target="_blank" rel="noopener" data-vid="b615Dmhrm4k" data-vtitle="에어레카 프로젝트 50 안내 영상">영상에서 신청 방법 확인</a></p></div>' : "";
    var chips = state.part === "roof" ? '<div style="margin-top:26px">' + chipsHTML() + '</div>' : "";
    return '<div class="sheet"><div class="hd"><h2>' + sym.ask + '</h2><span class="k">맞는 공법: ' + sym.names + '</span></div>' +
      '<p class="note">' + esc(NOTE[state.part]) + '</p>' +
      '<div class="vs"><h3 class="o">기존 방식의 한계</h3><h3>펜테크 공법</h3>' + rows + '</div>' + chips + promo +
      '<div class="actions"><button type="button" class="btn line" data-open="' + state.part + '">' + PART_LABEL[state.part] + ' 공법 자세히 보기</button><a class="btn" href="inquiry.html">이 증상으로 상담 신청</a></div></div>';
  }

  /* ── 화면: 메인 ── */
  function projectBand(){
    if(pbandClosed) return "";
    return '<section class="pband" aria-label="에어레카 프로젝트 50 안내"><div class="wrap"><div class="ptxt">' +
      '<p class="ptit">에어레카 프로젝트 50</p><p class="pbig">50개 단지, 1차 서비스 무료</p><p class="pdesc">' + PROJ + '</p></div>' +
      '<div class="pact"><a class="btn line" href="' + VID + '" target="_blank" rel="noopener" data-vid="b615Dmhrm4k" data-vtitle="에어레카 프로젝트 50 안내 영상">' + ico("play") + '영상에서 확인하기</a>' +
      '<button type="button" class="btn" data-kind="에어레카 프로젝트 50 문의">프로젝트 50 문의하기</button></div>' +
      '<button type="button" class="pclose" data-close-band="1" aria-label="에어레카 프로젝트 50 안내 닫기">' + ico("x") + '</button></div></section>';
  }
  function viewHome(){
    var syms = pickHTML("data-sym", state.part, SYM.map(function(x){ return { key:x.key, name:x.ask, sub:x.s }; }));
    var picks = ["dzRLmCX-Hfs", "VmghBW3ZedI", "sOnqqD5pO6A"].map(function(id){ return CASES.filter(function(c){ return c.id===id; })[0]; }).filter(Boolean).map(function(c){ return caseRow(c); }).join("");
    return projectBand() + '<section class="ask"><div class="wrap"><h1>어디가 문제인가요?</h1>' +
      '<p class="sub">건설보수를 전문으로 하는 기업 ㈜펜테크입니다. 옥상 누수, 외벽 균열, 지하주차장 바닥을 보수합니다. 문제가 생긴 곳을 고르면 맞는 공법을 바로 보여 드립니다.</p>' +
      syms + sheetHTML() + '</div></section>' +
      '<section class="sec"><div class="wrap"><div class="two">' +
        '<div><h2>' + ico("shield") + '인증과 특허로 확인합니다</h2><p class="lede">증서 이미지를 눌러 크게 볼 수 있습니다. 종류를 누르면 회사소개의 증서 모음으로 이동합니다.</p><ul class="proof">' +
          [["pt", "특허증"], ["tm", "상품등록증"], ["eco", "환경표시 인증서"]].map(function(k){
            var n = CERTS.filter(function(c){ return c.k === k[0]; }).length;
            return '<li><a href="about.html?cert=' + k[0] + '#certs"><span class="bigno">' + n + '<small>건</small></span>' + k[1] + '</a></li>';
          }).join("") + '</ul></div>' +
        '<div><h2>' + ico("cube") + '에어레카</h2><p class="lede">AI 기반 건축물 외벽 균열 정밀 진단 시스템입니다. 2025년 12월에 런칭했습니다. 경험에 데이터를 더합니다.</p><ol class="aflow" aria-label="에어레카 진행 순서"><li><span class="fno">1</span><b>AI 균열 진단</b><span class="fdesc">AI와 드론으로 외벽 균열을 찾아 데이터로 기록합니다.</span></li><li><span class="fno">2</span><b>보수 시공</b><span class="fdesc">진단한 균열을 보수하고 다시 칠합니다.</span></li><li><span class="fno">3</span><b>결과 검증</b><span class="fdesc">시공 뒤 드론으로 다시 점검해 결과를 확인합니다.</span></li></ol><p class="more"><a href="about.html#areka">에어레카 자세히 보기</a></p></div></div></div></section>' +
      '<section class="sec alt"><div class="wrap"><h2>비슷한 건물의 시공사례</h2><p class="lede">영상을 누르면 창으로 재생됩니다.</p><ul class="rows">' + picks + '</ul>' +
        '<p style="margin-top:20px"><a class="btn line" href="cases.html">시공사례 전체 보기</a></p></div></section>' + bandHTML();
  }

  /* ── 화면: 공법 찾기 ── */
  function viewMethods(){
    var tabs = PARTS.map(function(p){ return '<button type="button" class="tab" data-part="' + p.key + '" aria-pressed="' + (state.part===p.key) + '">' + p.label + '</button>'; }).join("");
    var part = PARTS.filter(function(p){ return p.key===state.part; })[0];
    var items = part.items.map(function(m){
      return '<div class="method"><h2>' + m.name + '<small>' + m.kind + '</small></h2><p class="note symptom">' + esc(m.symptom) + '</p>' +
        '<div class="mside">' + baHTML(m.name) + '<div class="mph">' + (METHPH[m.name] || []).map(function(k){ return photo(k, m.name + " 시공 현장 사진"); }).join("") + '</div><p class="phsrc">' + (BA[m.name] ? "완성된 다른 현장의 사진" : "시공 현장 사진") + '</p></div><ul>' +
        m.points.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' +
        '<p class="more"><a href="faq.html?g=' + encodeURIComponent(m.faq) + '">' + m.name + ' 질문 보기</a></p></div>';
    }).join("");
    var steps = part.items.some(function(m){ return m.steps; }) ? '<div style="margin-top:32px">' + chipsHTML() + '</div>' : "";
    var gloss = GLOSS.map(function(g){ return '<details class="gloss"><summary>' + esc(g[0]) + '</summary><p>' + esc(g[1]) + '</p></details>'; }).join("");
    return '<section class="phead"><div class="wrap"><h1>문제가 생긴 곳으로 공법을 찾으세요</h1>' +
      '<p class="lede">지붕, 외벽, 바닥 중에서 고르면 그 부위의 증상과 공법이 나옵니다.</p></div></section><section class="sec"><div class="wrap">' +
      '<div class="tabs" role="group" aria-label="부위 선택">' + tabs + '</div>' + items + steps +
      '<div class="cmp"><h2>기존 방식과 무엇이 다른가</h2>' + compareTable(state.part) + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><h2>처음 듣는 말</h2><p class="lede">공법 설명에 나오는 용어입니다. 누르면 풀이가 열립니다.</p><div style="margin-top:14px">' + gloss + '</div></div></section>' + bandHTML();
  }

  /* ── 화면: 시공사례 ── */
  function viewCases(){
    /* 한 조건을 뺀 나머지 조건으로 거른 목록: 탭마다 "지금 고르면 몇 편인지"를 보여 주려고 쓴다 */
    function filt(skip){
      return CASES.filter(function(c){
        return (skip==="part" || state.casePart==="all" || c.part===state.casePart) &&
               (skip==="type" || state.caseType==="all" || c.type===state.caseType) &&
               (skip==="vt" || state.caseVt==="all" || c.vt===state.caseVt);
      });
    }
    function count(list, key, val){ return list.filter(function(c){ return c[key]===val; }).length; }
    function selBox(key, label, cur, opts){
      return '<div class="fsel"><label for="f-' + key + '">' + label + '</label><select id="f-' + key + '" data-csel="' + key + '">' + opts.map(function(o){
        var off = o[2] === 0 && o[0] !== cur && o[0] !== "all";
        return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + (off ? " disabled" : "") + '>' + o[1] + ' (' + o[2] + '편)</option>';
      }).join("") + '</select></div>';
    }
    function tabBtn(attr, val, label, n, sel){
      var off = n === 0 && !sel;
      return '<button type="button" class="tab" ' + attr + '="' + val + '" aria-pressed="' + sel + '"' + (off ? " disabled" : "") + '>' + label + '<span class="n">' + n + '</span></button>';
    }
    var byPart = filt("part"), byType = filt("type"), byVt = filt("vt");
    var tp = pickHTML("data-cpart", state.casePart, [
      { key:"roof", name:"지붕", sub:count(byPart, "part", "roof") + "편" },
      { key:"wall", name:"외벽", sub:count(byPart, "part", "wall") + "편" },
      { key:"floor", name:"바닥", sub:count(byPart, "part", "floor") + "편" }
    ], "sm") + (state.casePart !== "all" ? '<p style="margin-top:6px"><button type="button" class="pall" data-cpart="all">모든 부위 보기</button></p>' : "");
    var tt = selBox("type", "건물 종류", state.caseType, [["all", "전체", byType.length]].concat(CASE_TYPES.filter(function(t){ return count(CASES, "type", t[0]) > 0; }).map(function(t){
      return [t[0], t[1], count(byType, "type", t[0])];
    })));
    var vv = selBox("vt", "영상 종류", state.caseVt, [["all", "전체", byVt.length]].concat(CASE_VT.filter(function(v){ return count(CASES, "vt", v) > 0; }).map(function(v){
      return [v, v, count(byVt, "vt", v)];
    })));
    var rows = filt("none");
    var shown = rows.slice(0, state.caseShow);
    var any = state.casePart!=="all" || state.caseType!=="all" || state.caseVt!=="all";
    var list = rows.length ? '<ul class="rows">' + shown.map(caseRow).join("") + '</ul>' : '<p class="lede">이 조건에 맞는 영상이 없습니다. 조건을 바꿔 보세요.</p>';
    var more = '<div class="morebox">' +
      (rows.length > shown.length ? '<button type="button" class="btn line" data-more="' + shown.length + '">영상 ' + Math.min(20, rows.length - shown.length) + '편 더 보기</button>' : "") +
      (any ? '<button type="button" class="pall" data-creset="1">조건 모두 지우기</button>' : "") + '</div>';
    return '<section class="phead"><div class="wrap"><h1>우리 건물과 비슷한 사례를 찾으세요</h1>' +
      '<p class="lede">옥상남TV 영상 가운데 지붕, 외벽, 바닥을 시공한 ' + CASES.length + '편입니다. 부위, 건물 종류, 영상 종류를 고르면 비슷한 영상만 남습니다. 영상을 누르면 창으로 재생됩니다. 전체 영상은 <a href="https://www.youtube.com/@roofmanTV" target="_blank" rel="noopener">옥상남TV</a>' + '에서 볼 수 있습니다.</p></div></section><section class="sec"><div class="wrap">' +
      '<div class="cgrid"><div class="cside" role="group" aria-label="영상 조건">' + tp + '<div class="fsels">' + tt + vv + '</div></div><div class="cmain">' +
      '<p class="cnt" aria-live="polite">' + rows.length + '편<span>' + (rows.length > shown.length ? ', 최신순으로 ' + shown.length + '편을 보여 줍니다' : ', 최신순') + '</span></p>' + list + more +
      '</div></div></div></section>' + bandHTML();
  }

  /* 연혁: 시기(era) 넷, 최근 순. 시기 안에서 연도, 달, 내용 순 */
  function historyHTML(){
    return HISTORY.map(function(g){
      return '<div class="era"><div class="era-h"><h3>' + esc(g.name) + '</h3><p class="per">' + esc(g.p) + '</p><p class="sub">' + esc(g.sub) + '</p></div>' +
        g.y.map(function(y){
          return '<div class="yr"><h4>' + esc(y.y) + '년</h4><ul class="ms">' +
            y.m.map(function(m){
              return '<li><b class="mo">' + Number(m[0]) + '월</b><div>' + m[1].map(function(t){ return '<p>' + esc(t) + '</p>'; }).join("") + '</div></li>';
            }).join("") + '</ul></div>';
        }).join("") + '</div>';
    }).join("");
  }

  /* ── 화면: 회사소개 ── */
  function viewAbout(){
    return '<section class="phead"><div class="wrap"><h1>건설보수를 전문으로 하는 기업 ㈜펜테크</h1>' +
      '<p class="lede">정확한 공법과 검증된 기술력으로 건축물에 새로운 가치를 더하고, 안전한 주거 환경과 지속가능한 미래 공간을 만들어갑니다.</p>' +
      '<ul class="jump" aria-label="이 쪽의 구역으로 이동"><li><a href="#history">연혁</a></li><li><a href="#certs">특허와 인증</a></li><li><a href="#areka">에어레카</a></li><li><a href="#areka-videos">에어레카 영상</a></li><li><a href="#news">회사 소식 영상</a></li><li><a href="#press">언론</a></li><li><a href="#partner">협약 문의</a></li></ul></div></section>' +
      '<section class="sec alt" id="history"><div class="wrap"><h2>연혁</h2>' +
      '<p class="lede">2007년 4월 ㈜펜테크 설립부터 2025년 12월까지의 걸음입니다.</p>' + historyHTML() +
      '</div></section>' +
      '<section class="sec" id="certs"><div class="wrap"><h2>특허와 인증</h2>' +
      '<p class="lede">특허와 인증 증서입니다. 증서를 누르면 크게 볼 수 있습니다.</p>' + certHTML() + '</div></section>' +
      '<section class="sec alt" id="areka"><div class="wrap"><div class="two"><div><h2>에어레카</h2>' +
        '<h3 style="margin-top:12px">무엇을 하는가</h3><p class="lede" style="margin-top:4px">AI 기반 건축물 외벽 균열 정밀 진단 시스템입니다. AI·드론 기술로 건물을 더 정밀하게 관리하고, 데이터 기반 진단으로 위험 요소를 더 빠르게 발견하고 더 안전하게 대응합니다.</p>' +
        '<h3 style="margin-top:16px">결과는 무엇인가</h3><p class="lede" style="margin-top:4px">건물의 상태를 데이터로 기록하고, 보수 시공 과정과 결과를 객관적으로 확인할 수 있도록 돕는 건물 유지보수 플랫폼입니다. 건물을 3D로 확인하고, AI 균열 진단부터 보수 시공, 결과 검증까지 연결합니다.</p>' +
        '<p class="src" style="font-size:calc(16px*var(--fs));color:var(--muted)">에어레카를 소개한 영상: <a href="' + VID + '" target="_blank" rel="noopener">옥상남TV 영상</a>' + '</p>' +
        '</div><div><h2>지금 진행하는 일</h2><div class="promo"><b>에어레카 프로젝트 50</b><p>' + PROJ + '</p></div></div>' +
      '</div></div></section>' +
      '<section class="sec" id="areka-videos"><div class="wrap"><h2>에어레카 영상 ' + AREKA.length + '편</h2>' +
      '<p class="lede">AI 드론 진단 현장, 출범식, 전시 소개 영상입니다. 영상을 누르면 창으로 재생됩니다.</p><ul class="rows">' + AREKA.map(function(c){ return vidRow(c, undefined, "에어레카"); }).join("") + '</ul></div></section>' +
      '<section class="sec alt" id="news"><div class="wrap"><h2>옥상남TV 회사 소식 ' + NEWS.length + '편</h2>' +
      '<p class="lede">업무협약, 전시와 박람회, 해외 활동, 행사 영상입니다. 시공 영상은 시공사례에서 볼 수 있습니다.</p>' + newsHTML() +
      '</div></section>' +
      '<section class="sec" id="press"><div class="wrap"><h2>언론에서 본 펜테크</h2>' +
      '<p class="lede">기사를 누르면 새 창에서 열립니다.</p>' + pressHTML() +
      '</div></section>' +
      '<section class="sec alt" id="partner"><div class="wrap"><h2>함께할 협약사를 찾습니다</h2><p class="lede">협약을 원하시면 상담 신청에서 문의 종류를 "협약문의"로 고르세요. 협약사 리스트는 <a href="https://pentech.kr/kor/partner/list.html" target="_blank" rel="noopener">협약사 리스트 쪽</a>' + '에 있습니다.</p>' +
      '<p style="margin-top:18px"><a class="btn line" href="inquiry.html">협약 문의하기</a></p></div></section>' + bandHTML();
  }

  /* ── 화면: 자주 묻는 질문 ── */
  function viewFaq(){
    var tabs = FAQ_GROUPS.map(function(g){ return '<button type="button" class="tab" data-fgroup="' + g + '" aria-pressed="' + (state.faq===g) + '">' + (g==="로드가드" ? "로드가드·폴리우레아" : g) + '</button>'; }).join("");
    var rows = FAQ.map(function(f, i){ return { f:f, i:i }; }).filter(function(r){ return state.faq==="전체" || r.f[0]===state.faq; });
    var list = rows.map(function(r){
      var open = state.faqOpen === r.i;
      return '<div class="qa"><button type="button" data-qa="' + r.i + '" aria-expanded="' + open + '" aria-controls="a' + r.i + '"><span class="q">Q</span><span><span class="chip">' + esc(r.f[0]) + '</span>' + esc(r.f[2]) + '</span><span class="sign">' + (open ? "−" : "+") + '</span></button>' +
        '<div class="a" id="a' + r.i + '"' + (open ? "" : " hidden") + '>' + esc(r.f[3]) + '</div></div>';
    }).join("");
    return '<section class="phead"><div class="wrap"><h1>자주 묻는 질문</h1><p class="lede">공법별로 많이 묻는 내용입니다. 질문을 누르면 답이 열리고, 한 번에 하나만 열립니다.</p></div></section><section class="sec"><div class="wrap">' +
      '<div class="cgrid faqgrid"><div class="tabs vert" role="group" aria-label="공법 선택">' + tabs + '</div><div>' + list + '</div></div></div></section>' + bandHTML();
  }

  /* ── 화면: 상담 신청 (화면만 만든 폼) ── */
  function viewInquiry(){
    return '<section class="phead"><div class="wrap"><h1>상담 신청</h1><p class="lede">필요한 내용만 적으면 됩니다. 파일 첨부는 선택입니다.</p></div></section><section class="sec"><div class="wrap">' +
      '<div class="formgrid"><form id="inq" novalidate>' +
        '<p class="warnbox">이 사이트의 상담 신청 폼은 실제로 문의를 보내지 않습니다. 입력 확인 화면만 동작하니 실제 이름, 전화번호, 이메일은 적지 마세요.</p>' +
        '<fieldset><legend>문의 종류</legend><div class="radios">' + ["견적문의","협약문의","에어레카 프로젝트 50 문의"].map(function(k){ return '<label><input type="radio" name="kind" value="' + k + '"' + (state.kind===k ? " checked" : "") + '>' + k + '</label>'; }).join("") + '</div>' +
        '</fieldset>' +
        '<div class="field" data-f="name"><label for="f-name">담당자명<span class="req">필수</span></label><input id="f-name" type="text" autocomplete="off"><p class="err" id="err-name" role="alert" hidden></p></div>' +
        '<div class="field" data-f="company"><label for="f-company">회사명<span class="opt">선택</span></label><input id="f-company" type="text" autocomplete="off"></div>' +
        '<div class="field" data-f="tel"><label for="f-tel">연락처<span class="req">필수</span></label><input id="f-tel" type="tel" inputmode="tel" placeholder="예: 010-0000-0000" autocomplete="off"><p class="err" id="err-tel" role="alert" hidden></p></div>' +
        '<div class="field" data-f="email"><label for="f-email">이메일<span class="opt">선택</span></label><input id="f-email" type="email" placeholder="예: name@example.com" autocomplete="off"><p class="err" id="err-email" role="alert" hidden></p></div>' +
        '<div class="field" data-f="body"><label for="f-body">문의 내용<span class="req">필수</span></label><textarea id="f-body" placeholder="예: 옥상 누수, 건물 종류, 궁금한 점"></textarea><p class="err" id="err-body" role="alert" hidden></p></div>' +
        '<div class="field"><label for="f-file">사진이나 도면<span class="opt">선택</span></label><input id="f-file" type="file"></div>' +
        '<div><label class="consent" id="consent"><input id="f-agree" type="checkbox"><span>개인정보 수집에 동의합니다. 문의에 대한 회신 목적으로만 사용되며, 문의 응대 후 파기됩니다.</span></label><p class="err" id="agree-err" role="alert" hidden>동의에 체크해야 입력 확인을 마칠 수 있습니다.</p></div>' +
        '<div><button type="submit" class="btn">입력 확인</button></div><div id="inq-result" aria-live="polite"></div></form>' +
      '<aside><h2 style="font-size:calc(26px*var(--fs));margin-bottom:10px">상담 후에는 이렇게 진행됩니다</h2><ol class="flow">' +
        '<li><span class="n">1</span><span><b>상담 신청</b><span class="d">문제가 생긴 곳과 건물 종류를 알려 주세요.</span></span></li>' +
        '<li><span class="n">2</span><span><b>사전 진단</b><span class="d">현장 상태를 보고 적용 가능 여부를 판단합니다.</span></span></li>' +
        '<li><span class="n">3</span><span><b>시공</b><span class="d">공법에 정해진 공정 순서대로 진행합니다.</span></span></li></ol>' +
      '<div class="tel-box"><b>전화로 문의하기</b><p class="tel2">1599-7041</p><p>고객문의 전화입니다.</p></div></aside></div></div></section>';
  }
  function setErr(field, msg){
    var box = document.querySelector('[data-f="' + field + '"]'); if(!box) return;
    var p = box.querySelector(".err"), inp = box.querySelector("input,textarea");
    box.classList.toggle("bad", !!msg);
    if(p){ p.hidden = !msg; p.textContent = msg || ""; }
    if(inp && p){ if(msg){ inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", p.id); } else { inp.removeAttribute("aria-invalid"); inp.removeAttribute("aria-describedby"); } }
  }
  function validateForm(){
    var ok = true, first = null;
    var name = document.getElementById("f-name").value.trim();
    var tel = document.getElementById("f-tel").value.trim();
    var email = document.getElementById("f-email").value.trim();
    var body = document.getElementById("f-body").value.trim();
    var digits = tel.replace(/[^0-9]/g, "");
    function bad(id, field, msg){ setErr(field, msg); if(msg){ ok = false; if(!first) first = document.getElementById(id); } }
    bad("f-name","name", name ? "" : "담당자명을 입력해 주세요.");
    bad("f-tel","tel", !tel ? "연락처를 입력해 주세요." : (/^[0-9\-\s]+$/.test(tel) && digits.length >= 9 && digits.length <= 11 ? "" : "숫자와 하이픈만 써서 9~11자리로 입력해 주세요."));
    bad("f-email","email", !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "이메일 형식이 맞지 않습니다. 예: name@example.com");
    bad("f-body","body", body ? "" : "문의 내용을 입력해 주세요.");
    var agree = document.getElementById("f-agree").checked;
    document.getElementById("agree-err").hidden = agree;
    document.getElementById("consent").classList.toggle("bad", !agree);
    var ag = document.getElementById("f-agree");
    if(agree){ ag.removeAttribute("aria-invalid"); ag.removeAttribute("aria-describedby"); } else { ag.setAttribute("aria-invalid", "true"); ag.setAttribute("aria-describedby", "agree-err"); }
    if(!agree){ ok = false; if(!first) first = ag; }
    return { ok:ok, first:first };
  }

  /* ── 쪽 정하기: 각 HTML의 body에 data-page가 적혀 있다 ── */
  var ROUTES = { home:viewHome, methods:viewMethods, cases:viewCases, about:viewAbout, faq:viewFaq, inquiry:viewInquiry };
  var TITLES = { home:"펜테크 어디가 문제인가요", methods:"공법 찾기 | 펜테크", cases:"시공사례 | 펜테크", about:"회사소개 | 펜테크", faq:"자주 묻는 질문 | 펜테크", inquiry:"상담 신청 | 펜테크" };
  var view = document.getElementById("view");
  function routeName(){ var p = document.body.dataset.page; return ROUTES[p] ? p : "home"; }
  function render(animate){
    var r = routeName();
    view.innerHTML = ROUTES[r]();
    view.classList.toggle("enter", !!animate);
    if(animPick){ var pk = view.querySelector(".pick"); if(pk) pk.classList.add("pk-anim"); animPick = false; }
    document.title = TITLES[r];
    if(r === "cases") syncCaseUrl();
    document.querySelectorAll("[data-route]").forEach(function(a){
      if(a.dataset.route === r) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
    });
  }
  /* 다른 쪽에서 넘어온 선택(부위, 문의 종류, 질문 묶음)을 주소에서 읽는다 */
  function readParams(){
    var q = new URLSearchParams(location.search);
    var part = q.get("part"); if(part === "roof" || part === "wall" || part === "floor"){ state.part = part; }
    var kind = q.get("kind"); if(["견적문의","협약문의","에어레카 프로젝트 50 문의"].indexOf(kind) >= 0){ state.kind = kind; }
    var g = q.get("g"); if(g && FAQ_GROUPS.indexOf(g) >= 0){ state.faq = g; state.faqOpen = -1; }
    var cert = q.get("cert"); if(cert === "tm" || cert === "pt" || cert === "eco"){ state.certKind = cert; }
    var cp = q.get("cpart"); if(cp === "roof" || cp === "wall" || cp === "floor"){ state.casePart = cp; }
    var ct = q.get("ctype"); if(ct && CASE_TYPES.some(function(t){ return t[0] === ct; })){ state.caseType = ct; }
    var cv = q.get("cvt"); if(cv && CASE_VT.indexOf(cv) >= 0){ state.caseVt = cv; }
  }
  /* 시공사례에서 고른 부위, 건물 종류, 영상 종류를 주소에 남겨 새로고침과 공유가 되게 한다 */
  function syncCaseUrl(){
    if(!window.history || !history.replaceState || !location.pathname) return;
    var q = new URLSearchParams();
    if(state.casePart !== "all") q.set("cpart", state.casePart);
    if(state.caseType !== "all") q.set("ctype", state.caseType);
    if(state.caseVt !== "all") q.set("cvt", state.caseVt);
    var s = q.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
  }
  function focusBy(sel){ var el = view.querySelector(sel); if(el) el.focus(); }

  /* 건너뛰기 링크: 루트 주소는 <base href="site/">라 #main이 다른 주소로 풀리므로 직접 포커스를 옮긴다 */
  document.addEventListener("click", function(e){
    var sk = e.target.closest && e.target.closest("a.skip");
    if(!sk) return;
    var mn = document.getElementById("main");
    if(mn){ e.preventDefault(); mn.focus(); mn.scrollIntoView(); }
  });

  document.addEventListener("click", function(e){
    if(e.target.classList && e.target.classList.contains("lb")){ vbClose(); lbClose(); return; }
    var v = e.target.closest("a[data-vid]");
    if(v && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){
      if(vbOpen(v.dataset.vid, v.dataset.vtitle || "", v)){ e.preventDefault(); return; }
    }
    var t = e.target.closest("button,a"); if(!t) return;
    if(t.dataset.vb !== undefined){ vbClose(); return; }
    if(t.dataset.step !== undefined){ selectStep(Number(t.dataset.step)); return; }
    if(t.dataset.sym !== undefined){ state.part = t.dataset.sym; animPick = true; render(); focusBy('[data-sym="' + state.part + '"]'); return; }
    if(t.dataset.closeBand !== undefined){
      pbandClosed = true;
      try { sessionStorage.setItem("pentech-pband", "1"); } catch(err) {}
      var pb = document.querySelector(".pband");
      var mn = document.getElementById("main"); if(mn) mn.focus();
      if(pb){
        var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if(calm){ pb.remove(); }
        else {
          pb.setAttribute("aria-hidden", "true");
          pb.classList.add("closing");
          setTimeout(function(){ if(pb.parentNode) pb.remove(); }, 700);
        }
      }
      return;
    }
    if(t.dataset.kind !== undefined){ location.href = "inquiry.html?kind=" + encodeURIComponent(t.dataset.kind); return; }
    if(t.dataset.open !== undefined){ location.href = "methods.html?part=" + t.dataset.open; return; }
    if(t.dataset.part !== undefined){ state.part = t.dataset.part; render(); focusBy('[data-part="' + state.part + '"]'); return; }
    if(t.dataset.cpart !== undefined){ state.casePart = t.dataset.cpart; state.caseShow = 20; animPick = true; render(); focusBy('[data-cpart="' + t.dataset.cpart + '"]'); return; }
    if(t.dataset.creset !== undefined){ state.casePart = "all"; state.caseType = "all"; state.caseVt = "all"; state.caseShow = 20; render(); focusBy('[data-csel="type"]'); return; }
    if(t.dataset.ckind !== undefined){ state.certKind = t.dataset.ckind; render(); focusBy('[data-ckind="' + t.dataset.ckind + '"]'); return; }
    if(t.dataset.cert !== undefined){ lbOpen(Number(t.dataset.cert), t); return; }
    if(t.dataset.lb !== undefined){ if(t.dataset.lb === "close") lbClose(); else lbStep(t.dataset.lb === "next" ? 1 : -1); return; }
    if(t.dataset.ngrp !== undefined){ state.newsGrp = t.dataset.ngrp; state.newsShow = 10; render(); focusBy('[data-ngrp="' + t.dataset.ngrp + '"]'); return; }
    if(t.dataset.pyear !== undefined){ state.pressYear = t.dataset.pyear; state.pressShow = 10; render(); focusBy('[data-pyear="' + t.dataset.pyear + '"]'); return; }
    if(t.dataset.pmore !== undefined){ var pf = Number(t.dataset.pmore); state.pressShow += 10; render(); focusBy('[data-prow="' + pf + '"] a'); return; }
    if(t.dataset.nmore !== undefined){ var nf = Number(t.dataset.nmore); state.newsShow += 10; render(); focusBy('[data-nrow="' + nf + '"] a'); return; }
    if(t.dataset.more !== undefined){ var from = Number(t.dataset.more); state.caseShow += 20; render(); focusBy('[data-row="' + from + '"] a'); return; }
    if(t.dataset.fgroup !== undefined){ state.faq = t.dataset.fgroup; state.faqOpen = -1; render(); focusBy('[data-fgroup="' + t.dataset.fgroup + '"]'); return; }
    if(t.dataset.qa !== undefined){
      var i = Number(t.dataset.qa);
      state.faqOpen = state.faqOpen === i ? -1 : i;
      render(); focusBy('[data-qa="' + i + '"]');
    }
  });
  document.addEventListener("change", function(e){
    var s = e.target, k = s.dataset && s.dataset.csel; if(!k) return;
    if(k === "type") state.caseType = s.value; else state.caseVt = s.value;
    state.caseShow = 20; render(); focusBy('[data-csel="' + k + '"]');
  });
  document.addEventListener("submit", function(e){
    if(e.target.id !== "inq") return;
    e.preventDefault();
    var v = validateForm(), out = document.getElementById("inq-result");
    if(!v.ok){ out.innerHTML = ""; if(v.first) v.first.focus(); return; }
    out.innerHTML = '<p class="result">입력 확인을 마쳤습니다. 이 폼은 문의를 보내지 않습니다. 실제 문의는 고객문의 전화 1599-7041로 해 주세요.</p>';
  });
  document.addEventListener("input", function(e){
    var f = e.target.closest("[data-f]"); if(f && f.classList.contains("bad")){ setErr(f.dataset.f, ""); }
    if(e.target.id === "f-agree" && e.target.checked){ document.getElementById("agree-err").hidden = true; document.getElementById("consent").classList.remove("bad"); e.target.removeAttribute("aria-invalid"); e.target.removeAttribute("aria-describedby"); }
  });

  readParams();
  render(true);
})();
