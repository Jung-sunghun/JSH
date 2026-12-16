/* ═══════════════════════════════════════════════════════════════════════
   저자 출간 도서 — 노란 카드 단추와 안내 창 (모든 서고 공통)
   ─────────────────────────────────────────────────────────────────────
   목회서고 대문(공유/index.html)에서 확정한 디자인·문구·표지를 그대로
   옮겨, 모든 서고가 같은 카드와 같은 안내 창을 쓰도록 한 파일로 모았습니다.

   붙이는 법 — 서고 HTML 끝에 한 줄:

     <script src="./js/author-books.js?v=20261216a"
             data-host="header.hero .wrap" data-stop=".statrow" defer></script>

   · data-host      카드를 넣을 머리(제목) 상자 — 이 상자 안의 앞쪽 자식들이
                    왼쪽 글이 되고, 노란 카드는 그 오른쪽에 선다.
                    카드는 제 높이(약 150px)를 지키고 왼쪽 글의 아랫선에 맞춘다.
   · data-stop      이 자식부터는 카드 아래로 내린다 (생략하면 모든 자식이 왼쪽)
   · data-split     이 자식부터는 카드 아래로 내려 화면 전폭을 쓴다 — 카드는 제목 옆
                    오른쪽 위에 올라가고, 소개 글은 그 아래 전폭으로 흐른다
                    (긴 소개 글이 카드에 밀려 줄줄이 길어지는 서고에 쓴다)

   ※ 머리 글과 카드만 「.abk-top」 한 줄에 묶는다. data-stop 뒤의 내용은
     상자 안에 그대로 두고 폭도 건드리지 않는다 — 서고의 grid·flex 배치와
     뒤따르는 카드·표·목차가 카드에 밀려 좁아지지 않게 하기 위해서다.
     (2026-12-11: 상자 전체를 grid로 바꾸던 방식이 신앙고백·성경주석·구약역사서고 등
      머리 뒤에 내용이 많은 서고의 본문을 한 칸 폭으로 눌러, 이 방식으로 바꾸었다)
   · data-mode      card(기본) · bar(머리 글 아래 오른쪽 슬림 띠) · pill(작은 단추)
   · data-pill-host pill 을 넣을 곳 (기본: data-host)
   · data-before    pill 을 이 자식 앞에 끼운다 (생략하면 맨 뒤)
   · data-watch     화면을 다시 그리는 서고 — 이 상자의 자식이 바뀌면 다시 붙인다
   · data-width     카드 너비를 직접 정할 때만 (기본: min(424px,46%))

   책이 늘거나 값이 바뀌면 이 파일 하나만 고치면 모든 서고에 함께 반영됩니다.
   (목회서고 대문 index.html 은 확정된 배치를 그대로 두려고 자기 안의 것을 씁니다)
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var SELF = document.currentScript;
  if (!SELF || window.__abkLoaded) return;
  window.__abkLoaded = 1;

  /* 이미 대문처럼 자기 카드가 있는 화면이면 아무것도 하지 않는다 */
  if (document.getElementById('hpBookBtn') || document.getElementById('hpBookModal')) return;

  function attr(n) { var v = SELF.getAttribute(n); return v == null ? '' : v; }

  /* 표지·그림 경로는 이 스크립트의 위치에서 계산한다 —
     공유/ 이든 JAEGUN/ 이든 similar-religions/ 이든 같은 파일이 그대로 돈다 */
  var SRC = SELF.src || '';
  var BASE = SRC.replace(/[?#].*$/, '').replace(/js\/author-books\.js$/, '');
  if (!BASE || BASE === SRC.replace(/[?#].*$/, '')) BASE = './';

  var CFG = {
    host: attr('data-host'),
    stop: attr('data-stop'),
    mode: attr('data-mode') || 'card',
    pillHost: attr('data-pill-host'),
    before: attr('data-before'),
    watch: attr('data-watch'),
    keep: attr('data-keep'),
    width: attr('data-width'),
    split: attr('data-split')
  };

  var CSS = `
/* ── 서고 머리 배치 — 왼쪽 제목·설명 글, 그 오른쪽 아래에 노란 카드 ──
   카드는 컴팩트한 제 높이를 지키고, 왼쪽 글의 아랫선에 딱 맞추어 선다.
   왼쪽 글 위쪽 옆은 숨 쉬는 여백으로 비워 둔다.
   머리 글과 카드만 이 한 줄(.abk-top)에 묶고, data-stop 뒤의 내용은 서고 상자의
   원래 자식으로 그대로 두어 전폭 흐름을 지킨다 — 서고 배치를 건드리지 않는다. */
.abk-top{display:flex;align-items:flex-start;gap:26px;width:100%;min-width:0}
.abk-top>.abk-left{flex:1 1 auto;min-width:0}
.abk-top>.abk-slot{flex:0 0 auto;align-self:flex-end;width:min(var(--abk-w,424px),46%);min-width:0;margin:0;
  display:flex;align-items:flex-end}
.abk-top>.abk-keep{flex:0 0 auto;align-self:flex-start}

/* ── data-split 화면 — 카드는 제목 옆 오른쪽 위로, 소개 글은 그 아래 전폭 ──
   제목 줄에만 카드를 나란히 올리고, 소개 글은 상자 안 원래 자리에서 전폭으로 흐른다 */
.abk-split>.abk-top>.abk-slot{align-self:flex-start}

/* ── 「저자 출간 도서」 큰 노란 카드 단추 ── */
#hpBookBtn{position:relative;display:grid;grid-template-rows:auto auto auto;gap:4px;
  width:100%;height:auto;
  margin:0;padding:9px 15px 8px;cursor:pointer;text-align:left;overflow:hidden;
  -webkit-appearance:none;appearance:none;font-family:inherit;font-size:17px;line-height:1.3;
  border:2px solid #ffeaa8;border-radius:17px;
  background:linear-gradient(158deg,#ffe879 0%,#ffd43b 44%,#ffc107 100%);
  color:#1a2740;
  box-shadow:0 12px 28px rgba(6,14,26,.45),0 2px 4px rgba(6,14,26,.28),
    inset 0 2px 0 rgba(255,255,255,.72),inset 0 -3px 0 rgba(163,112,0,.16);
  transition:transform .15s ease,box-shadow .18s ease,filter .15s ease;
  -webkit-tap-highlight-color:transparent}
#hpBookBtn:before{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(120% 92% at 10% -4%,rgba(255,255,255,.6),rgba(255,255,255,0) 60%)}
#hpBookBtn>*{position:relative;z-index:1}
#hpBookBtn:hover{transform:translateY(-2px);filter:saturate(1.05);
  box-shadow:0 18px 36px rgba(6,14,26,.52),0 3px 6px rgba(6,14,26,.3),
    inset 0 2px 0 rgba(255,255,255,.8),inset 0 -3px 0 rgba(163,112,0,.2)}
#hpBookBtn:active{transform:translateY(0)}
#hpBookBtn:focus-visible{outline:3px solid #fff8de;outline-offset:3px}

#hpBookBtn .hb-tag{justify-self:start;display:inline-flex;align-items:center;gap:6px;
  padding:2px 9px;border-radius:999px;background:rgba(255,255,255,.66);
  border:1px solid rgba(140,96,0,.3);color:#6a4700;
  font-size:11.5px;font-weight:900;letter-spacing:.02em;line-height:1.4;white-space:nowrap}
#hpBookBtn .hb-tag b{color:#8c2434;font-weight:900}
#hpBookBtn .hb-tag i{font-style:normal;color:#b8935a}

#hpBookBtn .hb-mid{display:flex;align-items:center;gap:12px;min-width:0}
#hpBookBtn .hb-cover{flex:0 0 auto;display:block;width:48px;height:auto;border-radius:3px;
  transform:rotate(-2.5deg);
  box-shadow:0 4px 10px rgba(80,52,0,.38),0 0 0 1px rgba(255,255,255,.5)}
#hpBookBtn .hb-txt{display:flex;flex-direction:column;gap:4px;min-width:0}
#hpBookBtn .hb-t1{display:block;font-size:20.5px;font-weight:900;letter-spacing:-.03em;
  color:#16233a;line-height:1.15}
#hpBookBtn .hb-t2{display:block;font-size:14px;font-weight:800;letter-spacing:-.01em;
  color:#5b4108;line-height:1.42}

#hpBookBtn .hb-cta{display:flex;align-items:center;justify-content:space-between;
  gap:8px;padding-top:5px;border-top:1px dashed rgba(126,86,0,.34);
  font-size:13px;font-weight:900;letter-spacing:-.01em;line-height:1.3;color:#3a2703}
#hpBookBtn .hb-cta i{font-style:normal;font-size:1.15em;transition:transform .15s ease}
#hpBookBtn:hover .hb-cta i{transform:translateX(4px)}

@media (min-width:901px) and (max-width:1199px){
  .abk-top{gap:20px}
  .abk-top>.abk-slot{width:min(var(--abk-w,408px),46%)}
  #hpBookBtn{padding:9px 13px 8px;font-size:16px}
  #hpBookBtn .hb-cover{width:47px}
  #hpBookBtn .hb-tag{font-size:11px}
  #hpBookBtn .hb-t1{font-size:18.5px}
  #hpBookBtn .hb-t2{font-size:13px}
  #hpBookBtn .hb-cta{font-size:12.5px}
}
/* 태블릿 가로 — 카드를 한 줄 띠로 펌쳐 넉넉한 가로 폭을 살린다 */
@media (min-width:601px) and (max-width:900px){
  #hpBookBtn{grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto;
    column-gap:16px;row-gap:6px;align-items:center;padding:12px 16px}
  #hpBookBtn .hb-tag{grid-column:1/-1;grid-row:1;justify-self:start;font-size:11.2px}
  #hpBookBtn .hb-mid{grid-column:1/3;grid-row:2;gap:14px}
  #hpBookBtn .hb-cover{width:54px}
  #hpBookBtn .hb-t1{font-size:19.5px}
  #hpBookBtn .hb-t2{font-size:13.2px}
  #hpBookBtn .hb-cta{grid-column:3;grid-row:2;align-self:center;
    padding:8px 15px;border:1px solid rgba(140,96,0,.28);border-radius:999px;
    background:rgba(255,255,255,.52);font-size:12.5px;white-space:nowrap;gap:7px}
}
@media (max-width:900px){
  .abk-top{flex-direction:column;align-items:stretch;gap:14px}
  .abk-top>.abk-left{flex:0 0 auto;order:1;width:100%}
  .abk-top>.abk-slot{order:2;width:100%;display:block;align-self:stretch}
  .abk-top>.abk-keep{order:3;align-self:stretch}
  .abk-split>.abk-top{align-items:stretch}
  #hpBookBtn{padding:12px 14px 11px;border-radius:16px;font-size:16px}
  #hpBookBtn .hb-cover{width:50px}
  #hpBookBtn .hb-tag{font-size:11.2px}
  #hpBookBtn .hb-t1{font-size:19px}
  #hpBookBtn .hb-t2{font-size:13.4px}
  #hpBookBtn .hb-cta{font-size:12.6px}
}
@media (max-width:430px){
  #hpBookBtn{padding:10px 12px 9px}
  #hpBookBtn .hb-cover{width:45px}
  #hpBookBtn .hb-tag{font-size:10.8px}
  #hpBookBtn .hb-t1{font-size:17.5px}
  #hpBookBtn .hb-t2{font-size:12.6px}
  #hpBookBtn .hb-cta{font-size:12.2px}
}

/* ── 「저자 출간 도서」 안내 창 ── */
#hpBookModal{display:none;position:fixed;inset:0;z-index:2147483600;margin:0;padding:0;border:0}
#hpBookModal.hbk-on{display:block}
#hpBookModal *{box-sizing:border-box}
#hpBookModal .hbk-veil{position:fixed;inset:0;z-index:0;background:rgba(10,6,12,.68);
  -webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#hpBookModal .hbk-scroll{position:fixed;inset:0;z-index:1;overflow:hidden;display:flex;
  align-items:center;justify-content:center;padding:18px 14px}
#hpBookModal .hbk-box{position:relative;display:flex;flex-direction:column;width:100%;max-width:790px;
  max-height:calc(100vh - 36px);margin:auto;
  background:#fdfbf6;color:#241a1c;border:1px solid #e4d3b4;border-radius:20px;
  box-shadow:0 30px 80px rgba(12,6,10,.5),0 2px 8px rgba(12,6,10,.22);
  font-family:inherit;font-size:16px;line-height:1.72;text-align:left;
  word-break:keep-all;overflow-wrap:break-word}
#hpBookModal .hbk-head{position:relative;flex:0 0 auto;padding:24px 26px 22px;color:#fff;overflow:hidden;
  border-radius:20px 20px 0 0;
  background:radial-gradient(125% 145% at 10% 0%,#a02d41 0%,#7c1f2e 46%,#4a0f1b 100%);
  box-shadow:0 6px 16px rgba(40,8,16,.18)}
#hpBookModal .hbk-head:after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 44%)}
#hpBookModal .hbk-eyebrow{position:relative;z-index:1;font-size:.71em;font-weight:800;letter-spacing:.22em;color:#f3d79b}
#hpBookModal .hbk-h1{position:relative;z-index:1;margin:8px 0 0;font-size:1.68em;line-height:1.3;
  font-weight:900;letter-spacing:-.035em;color:#fff}
#hpBookModal .hbk-h1 em{font-style:normal;color:#ffdfa2}
#hpBookModal .hbk-lead{position:relative;z-index:1;margin:9px 0 0;font-size:.9em;line-height:1.65;color:#f7e6cf}
#hpBookModal .hbk-x{position:absolute;top:13px;right:13px;z-index:3;width:40px;height:40px;
  display:flex;align-items:center;justify-content:center;margin:0;padding:0;cursor:pointer;
  -webkit-appearance:none;appearance:none;border:1px solid rgba(255,255,255,.55);border-radius:50%;
  background:rgba(255,255,255,.16);color:#fff;font-family:inherit;font-size:17px;font-weight:700;line-height:1}
#hpBookModal .hbk-x:hover{background:rgba(255,255,255,.32)}
#hpBookModal .hbk-x:focus-visible{outline:3px solid #f2dfb2;outline-offset:2px}
#hpBookModal .hbk-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:20px 26px 6px}
#hpBookModal .hbk-sec{margin:0 0 24px;padding:0 0 22px;border-bottom:1px dashed #e3d4bb}
#hpBookModal .hbk-sec:last-of-type{margin-bottom:10px;padding-bottom:0;border-bottom:0}
#hpBookModal .hbk-tag{display:flex;align-items:center;gap:8px;margin:0 0 12px;
  font-size:.82em;font-weight:900;letter-spacing:.01em;color:#8c2434}
#hpBookModal .hbk-tag .n{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;
  width:22px;height:22px;border-radius:50%;background:#8c2434;color:#fff;font-size:.9em;line-height:1}
#hpBookModal .hbk-tag .st{margin-left:auto;font-size:.84em;font-weight:800;color:#7a4b16;
  background:#fdf1d6;border:1px solid #e7cf9b;border-radius:999px;padding:2px 10px;white-space:nowrap}
#hpBookModal .hbk-feat{display:grid;grid-template-columns:186px 1fr;gap:20px;align-items:start}
#hpBookModal .hbk-cv{position:relative}
#hpBookModal .hbk-cover{display:block;width:100%;height:auto;border-radius:8px;background:#fff;
  border:1px solid #e6dcc9;box-shadow:0 12px 26px rgba(60,20,30,.26)}
#hpBookModal .hbk-pin{position:absolute;left:8px;bottom:8px;font-size:.66em;font-weight:900;letter-spacing:.02em;
  color:#fff;background:linear-gradient(180deg,#c8372f,#9c1f1a);border:1px solid #f0bda8;border-radius:6px;
  padding:2px 8px;box-shadow:0 2px 6px rgba(80,10,10,.4)}
#hpBookModal .hbk-kick{margin:0;font-size:.75em;font-weight:900;letter-spacing:.13em;color:#a1741f}
#hpBookModal .hbk-t1{margin:5px 0 0;font-size:1.32em;font-weight:900;letter-spacing:-.035em;color:#4a0f1b;line-height:1.34}
#hpBookModal .hbk-t2{margin:5px 0 0;font-size:.95em;font-weight:800;color:#8c2434;line-height:1.5}
#hpBookModal .hbk-copy{margin:10px 0 0;font-size:.9em;line-height:1.8;color:#3b2c2d}
#hpBookModal .hbk-meta{margin:9px 0 0;font-size:.77em;font-weight:700;color:#6d5949;line-height:1.6}
#hpBookModal .hbk-buy{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 0}
/* 서점이 셋일 때 — 부크크 두 자리를 한 줄에 두고 예스24를 아래 전폭으로 */
#hpBookModal .hbk-buy.hbk-buy-3>.hbk-btn:nth-child(3){grid-column:1/-1}
#hpBookModal .hbk-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  min-height:60px;padding:9px 10px;border-radius:12px;text-align:center;letter-spacing:-.01em;
  border:2px solid #6d1726;background:linear-gradient(180deg,#a02d41,#6d1726);color:#fff;
  box-shadow:0 7px 18px rgba(88,16,32,.32),inset 0 1px 0 rgba(255,255,255,.22);
  transition:filter .12s ease,transform .12s ease}
#hpBookModal .hbk-btn:hover{filter:brightness(1.08);transform:translateY(-1px)}
#hpBookModal .hbk-btn:focus-visible{outline:3px solid #8c2434;outline-offset:2px}
#hpBookModal .hbk-btn b{font-size:1.06em;font-weight:900}
#hpBookModal .hbk-btn span{font-size:.78em;font-weight:700;color:#ffdfa2}
#hpBookModal .hbk-btn.alt{border-color:#c1912f;background:linear-gradient(180deg,#fcedcb,#f0d69f);color:#5e1220;
  box-shadow:0 7px 18px rgba(120,80,10,.24),inset 0 1px 0 rgba(255,255,255,.75)}
#hpBookModal .hbk-btn.alt span{color:#8a5a1e}
#hpBookModal .hbk-note{margin:9px 0 0;font-size:.73em;color:#8a7563;line-height:1.6}
#hpBookModal .hbk-h3{margin:0 0 4px;font-size:1.14em;font-weight:900;letter-spacing:-.025em;color:#4a0f1b;line-height:1.4}
#hpBookModal .hbk-h3sub{margin:0 0 14px;font-size:.85em;color:#6a5850;line-height:1.6}
#hpBookModal .hbk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-items:stretch}
#hpBookModal .hbk-card{display:flex;flex-direction:column;padding:10px;border:1px solid #e6d8c0;border-radius:12px;
  background:#fff;box-shadow:0 3px 10px rgba(70,40,30,.07)}
#hpBookModal .hbk-card>div{display:flex;flex-direction:column;flex:1 1 auto;min-width:0}
#hpBookModal .hbk-card img{display:block;width:auto;max-width:100%;height:auto;max-height:252px;margin:0 auto;
  border-radius:6px;border:1px solid #eee3d0;background:#fff;box-shadow:0 6px 16px rgba(60,25,20,.14)}
#hpBookModal .hbk-card .no{margin:9px 0 0;font-size:.7em;font-weight:900;letter-spacing:.1em;color:#a1741f}
#hpBookModal .hbk-card .ti{margin:2px 0 0;font-size:.93em;font-weight:900;color:#3d1120;line-height:1.36}
#hpBookModal .hbk-card .sb{margin:3px 0 0;font-size:.76em;font-weight:800;color:#8c2434;line-height:1.45}
#hpBookModal .hbk-card .cp{margin:6px 0 0;font-size:.77em;color:#5d4c47;line-height:1.62}
#hpBookModal .hbk-card .mt{margin:7px 0 8px;font-size:.71em;color:#8a7563;line-height:1.5}
/* 카드 안 구매 단추 — 좁은 칸에 맞춘 작은 두 줄 */
#hpBookModal .hbk-card .hbk-buy{grid-template-columns:1fr;gap:6px;margin:0 0 8px}
#hpBookModal .hbk-card .hbk-btn{min-height:0;padding:7px 8px;border-radius:9px;gap:0}
#hpBookModal .hbk-card .hbk-btn b{font-size:.81em}
#hpBookModal .hbk-card .hbk-btn span{font-size:.69em}
#hpBookModal .hbk-badge{align-self:flex-start;margin:auto 0 0;padding-top:0;font-size:.68em;font-weight:900;color:#7a4b16;
  background:#fdf1d6;border:1px solid #e7cf9b;border-radius:999px;padding:2px 9px;white-space:nowrap}
#hpBookModal .hbk-next{position:relative;overflow:hidden;padding:20px 22px 19px;border-radius:14px;color:#fff;
  background:linear-gradient(135deg,#16304c 0%,#1d3a5c 58%,#122a44 100%);
  border:1px solid #2c4f74;box-shadow:inset 0 1px 0 rgba(255,255,255,.15)}
#hpBookModal .hbk-next .heb{position:absolute;top:6px;right:14px;font-size:2.5em;font-weight:700;line-height:1;color:rgba(243,215,155,.26)}
#hpBookModal .hbk-next h4{position:relative;margin:0;font-size:1.24em;font-weight:900;letter-spacing:-.03em;color:#fff;line-height:1.35}
#hpBookModal .hbk-next .sb{position:relative;margin:5px 0 0;font-size:.84em;font-weight:800;color:#f3d79b}
#hpBookModal .hbk-next .cp{position:relative;margin:9px 0 0;font-size:.86em;color:#e7eef7;line-height:1.78}
#hpBookModal .hbk-next .mt{position:relative;margin:9px 0 0;font-size:.76em;color:#bccde1}
#hpBookModal .hbk-vol{margin:22px 0 0;padding:0 0 22px;border-bottom:1px dashed #e3d4bb}
#hpBookModal .hbk-vol:last-of-type{margin-bottom:0;padding-bottom:0;border-bottom:0}
#hpBookModal .hbk-covers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:540px;margin:0 auto 14px;align-items:start}
#hpBookModal .hbk-covers figure{margin:0;min-width:0}
#hpBookModal .hbk-covers img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid #eee3d0;background:#fff;box-shadow:0 8px 20px rgba(60,25,20,.16)}
#hpBookModal .hbk-covers figcaption{margin:6px 0 0;text-align:center;font-size:.68em;font-weight:800;letter-spacing:.08em;color:#9a8467}
#hpBookModal .hbk-quote{margin:0 0 4px;padding:13px 18px;border-left:4px solid #c1912f;border-radius:0 10px 10px 0;
  background:#fdf7ea;font-size:.9em;font-weight:800;line-height:1.75;color:#5e1220}
#hpBookModal .hbk-volt{margin:4px 0 0;font-size:1.16em;font-weight:900;letter-spacing:-.03em;line-height:1.38;color:#4a0f1b}
#hpBookModal .hbk-vols{margin:4px 0 0;font-size:.87em;font-weight:800;color:#8c2434;line-height:1.5}
#hpBookModal .hbk-vhook{margin:11px 0 0;font-size:.9em;font-weight:800;line-height:1.72;color:#4a0f1b}
#hpBookModal .hbk-vold{margin:7px 0 0;font-size:.86em;line-height:1.8;color:#3b2c2d}
#hpBookModal .hbk-volm{margin:9px 0 0;font-size:.75em;font-weight:700;color:#6d5949;line-height:1.6}
#hpBookModal .hbk-vol .hbk-badge{display:inline-block;margin:10px 0 0}
#hpBookModal .hbk-foot{display:flex;flex:0 0 auto;align-items:center;justify-content:space-between;gap:10px;
  padding:14px 26px 16px;border-top:1px solid #e8dbc4;border-radius:0 0 20px 20px;
  background:linear-gradient(180deg,#fbf6ec,#f6efdf)}
#hpBookModal .hbk-cardlink{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;
  padding:0 16px;border-radius:11px;border:1.5px solid #b98a2a;background:#fff;color:#7a4b16;
  font-weight:900;font-size:.9em;text-decoration:none;box-shadow:0 2px 8px rgba(120,80,10,.12)}
#hpBookModal .hbk-cardlink:hover{background:#fffdf6;border-color:#8c2434}
#hpBookModal .hbk-close{min-height:46px;padding:0 26px;border-radius:11px;border:1.5px solid #4a0f1b;
  background:linear-gradient(180deg,#8c2434,#5e1320);color:#fff;font-family:inherit;font-weight:900;
  font-size:.92em;cursor:pointer}
#hpBookModal .hbk-close:hover{background:linear-gradient(180deg,#9c2b3e,#6d1726)}
#hpBookModal .hbk-close:focus-visible,#hpBookModal .hbk-cardlink:focus-visible{outline:3px solid #8c2434;outline-offset:2px}
@media (max-width:640px){
  #hpBookModal .hbk-scroll{padding:8px}
  #hpBookModal .hbk-box{border-radius:16px;font-size:15px;max-height:calc(100vh - 16px)}
  #hpBookModal .hbk-head{position:relative;padding:12px 54px 12px 16px;
    border-radius:16px 16px 0 0;box-shadow:none}
  #hpBookModal .hbk-eyebrow{display:none}
  #hpBookModal .hbk-lead{display:none}
  #hpBookModal .hbk-h1{font-size:1.14em;margin:0;line-height:1.32;letter-spacing:-.03em}
  #hpBookModal .hbk-x{position:absolute;top:50%;right:10px;transform:translateY(-50%);z-index:6;
    width:34px;height:34px;font-size:15px;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.55)}
  #hpBookModal .hbk-body{padding:15px 16px 4px}
  #hpBookModal .hbk-feat{grid-template-columns:1fr;gap:14px}
  #hpBookModal .hbk-cv{width:154px;margin:0 auto}
  #hpBookModal .hbk-t1{font-size:1.16em}
  #hpBookModal .hbk-tag{flex-wrap:wrap;gap:6px}
  #hpBookModal .hbk-tag .st{margin-left:0}
  #hpBookModal .hbk-buy{grid-template-columns:1fr;gap:8px}
  #hpBookModal .hbk-buy.hbk-buy-3>.hbk-btn:nth-child(3){grid-column:auto}
  #hpBookModal .hbk-grid{grid-template-columns:1fr;gap:10px}
  #hpBookModal .hbk-card{display:grid;grid-template-columns:84px 1fr;gap:11px;align-items:start}
  #hpBookModal .hbk-card img{width:84px;max-height:124px;margin:0;box-shadow:0 3px 10px rgba(60,25,20,.16)}
  #hpBookModal .hbk-card .no{margin-top:1px}
  #hpBookModal .hbk-next{padding:16px 16px 15px}
  #hpBookModal .hbk-next h4{font-size:1.08em}
  #hpBookModal .hbk-next .heb{font-size:1.9em;top:4px;right:10px}
  #hpBookModal .hbk-covers{gap:9px;max-width:none;margin:0 auto 12px}
  #hpBookModal .hbk-covers figcaption{font-size:.62em;margin-top:4px}
  #hpBookModal .hbk-quote{padding:11px 13px;font-size:.84em}
  #hpBookModal .hbk-volt{font-size:1.06em}
  #hpBookModal .hbk-vols{font-size:.82em}
  #hpBookModal .hbk-vhook{font-size:.86em}
  #hpBookModal .hbk-vold{font-size:.83em;line-height:1.75}
  #hpBookModal .hbk-foot{flex-direction:column-reverse;gap:8px;padding:12px 16px 14px}
  #hpBookModal .hbk-foot>*{width:100%}
}

/* ── 제목 글이 짧은 도구 화면 — 머리 글 아래 오른쪽에 놓는 슬림 띠 ──
   (개역개정·원어성경 그래프처럼 화면 오른쪽 위에 고정 단추가 있는 서고) */
.abk-barwrap{display:flex;justify-content:flex-end;margin:16px 0 8px}
.abk-bar{display:flex;align-items:center;gap:11px;max-width:100%;margin:0;
  padding:7px 14px 7px 11px;cursor:pointer;text-align:left;
  -webkit-appearance:none;appearance:none;font-family:inherit;font-size:13px;line-height:1.25;
  border:2px solid #ffeaa8;border-radius:14px;
  background:linear-gradient(158deg,#ffe879 0%,#ffd43b 44%,#ffc107 100%);
  color:#1a2740;
  box-shadow:0 7px 18px rgba(6,14,26,.26),inset 0 2px 0 rgba(255,255,255,.7);
  transition:transform .15s ease,box-shadow .18s ease,filter .15s ease;
  -webkit-tap-highlight-color:transparent}
.abk-bar:hover{transform:translateY(-1px);filter:saturate(1.05)}
.abk-bar:active{transform:none}
.abk-bar:focus-visible{outline:3px solid #fff8de;outline-offset:2px}
.abk-bar .abk-bc{flex:0 0 auto;display:block;width:32px;height:auto;border-radius:2px;
  transform:rotate(-2.5deg);box-shadow:0 3px 8px rgba(80,52,0,.35),0 0 0 1px rgba(255,255,255,.5)}
.abk-bar .abk-btxt{display:flex;flex-direction:column;gap:1px;min-width:0}
.abk-bar .abk-b1{display:block;font-size:14px;font-weight:900;letter-spacing:-.02em;color:#16233a}
.abk-bar .abk-b2{display:block;font-size:12.5px;font-weight:800;color:#5b4108;white-space:nowrap}
.abk-bar .abk-bgo{margin-left:6px;font-size:12.5px;font-weight:900;color:#3a2703;white-space:nowrap}
.abk-bar .abk-bgo i{font-style:normal;font-size:1.1em}
@media (max-width:620px){
  .abk-barwrap{justify-content:stretch;margin-top:12px}
  .abk-bar{width:100%;padding:7px 11px 7px 9px;gap:9px}
  .abk-bar .abk-bc{width:28px}
  .abk-bar .abk-b2{white-space:normal}
  .abk-bar .abk-bgo{display:none}
}

/* ── 제목 글이 없는 도구 화면 — 같은 노란 빛의 작은 단추 ── */
.abk-pillwrap{display:inline-flex;align-items:center;margin:0;flex:0 0 auto}
.abk-pill{display:inline-flex;align-items:center;gap:7px;margin:0;padding:6px 12px 6px 7px;
  -webkit-appearance:none;appearance:none;cursor:pointer;font-family:inherit;
  font-size:13px;font-weight:900;line-height:1.2;letter-spacing:-.01em;white-space:nowrap;
  color:#1a2740;border:1.5px solid #ffeaa8;border-radius:999px;
  background:linear-gradient(158deg,#ffe879 0%,#ffd43b 44%,#ffc107 100%);
  box-shadow:0 4px 12px rgba(6,14,26,.3),inset 0 1.5px 0 rgba(255,255,255,.7);
  transition:transform .15s ease,filter .15s ease;-webkit-tap-highlight-color:transparent}
.abk-pill:hover{transform:translateY(-1px);filter:saturate(1.06)}
.abk-pill:active{transform:none}
.abk-pill:focus-visible{outline:3px solid #fff8de;outline-offset:2px}
.abk-pill .abk-pi{flex:0 0 auto;display:block;width:19px;height:auto;border-radius:2px;
  transform:rotate(-2.5deg);box-shadow:0 2px 5px rgba(80,52,0,.35)}
.abk-pill .abk-pa{font-style:normal;font-size:12px;color:#5b4108}
@media (max-width:600px){
  .abk-pill{padding:6px 10px 6px 6px;font-size:12px}
  .abk-pill .abk-pl{display:none}
}
/* 아주 좁은 화면 — 윗머리 단추 줄이 넘쳐 가로 스크롤이 생기지 않도록
   노란 단추가 들어 있는 머리줄만 다음 줄로 접히게 한다 (단추 크기는 그대로) */
@media (max-width:600px){
  .topbar:has(> .abk-pillwrap){flex-wrap:wrap}
}
`;

  var MODAL = `<!-- [저자 출간 도서] 안내 창 -->
<div id="hpBookModal" role="dialog" aria-modal="true" aria-labelledby="hpBookTitle" aria-hidden="true">
  <div class="hbk-veil" data-hbk-close="1"></div>
  <div class="hbk-scroll">
    <div class="hbk-box">
      <div class="hbk-head">
        <button type="button" class="hbk-x" data-hbk-close="1" aria-label="도서 안내 창 닫기">✕</button>
        <p class="hbk-eyebrow">SUNGHUN JUNG · 저자 출간 도서</p>
        <h2 class="hbk-h1" id="hpBookTitle">성경이 다시 열리는 순간<br><em>레위기에서 룻기까지</em></h2>
        <p class="hbk-lead">강단에서 선포한 말씀을 한 권씩 책으로 엮었습니다. 지금 서점에서 만나실 수 있는 책과, 곧 나올 책을 한자리에 모았습니다.</p>
      </div>
      <div class="hbk-body">
        <!-- ① 지금 판매 중 -->
        <section class="hbk-sec" aria-labelledby="hbkSec1">
          <p class="hbk-tag" id="hbkSec1"><span class="n">1</span>지금 판매 중 <span class="st">부크크 · 종이책·전자책</span></p>
          <div class="hbk-feat">
            <div class="hbk-cv">
              <span class="hbk-pin">판매 중</span>
              <img class="hbk-cover" src="{{BASE}}img/books/b1.webp" width="440" height="651" alt="송이꿀보다 더 달콤한 레위기 — 5대 제사, 복음의 심장을 열다 (표지)">
            </div>
            <div>
              <p class="hbk-kick">레위기 강해 · 제1권</p>
              <h3 class="hbk-t1">송이꿀보다 더 달콤한 레위기</h3>
              <p class="hbk-t2">5대 제사, 복음의 심장을 열다</p>
              <p class="hbk-copy">성경에서 가장 지루한 책으로 꼽히는 레위기가, 실은 구약의 복음서입니다. 번제의 온전한 태움은 전부를 드린 사랑이요, 소제의 고운 가루는 부서지신 그리스도이며, 화목제의 식탁은 그분으로 열린 교제입니다. 조항으로 배우면 율법으로 남지만, 그 조항이 가리키는 한 분을 보면 레위기가 복음의 심장으로 다시 열립니다. 레위기를 건너뛰어 민수기로 넘어가던 성경이, 이 한 권에서 멈추고 다시 읽히기 시작합니다.</p>
              <p class="hbk-meta">01~24강 · 레위기 1~7장 · A5 414쪽 · 개혁주의 구속사 강해</p>
              <div class="hbk-buy hbk-buy-3">
                <a class="hbk-btn" href="https://bookk.co.kr/bookStore/6b11c03238e4043186eaf757" target="_blank" rel="noopener noreferrer"><b>종이책 구매</b><span>25,600원 · 414쪽</span></a>
                <a class="hbk-btn alt" href="https://bookk.co.kr/bookStore/6b11c087fe19b875c2632c1e" target="_blank" rel="noopener noreferrer"><b>전자책 구매</b><span>9,100원 · EPUB</span></a>
                <a class="hbk-btn alt" href="https://www.yes24.com/product/goods/203775139" target="_blank" rel="noopener noreferrer"><b>예스24 전자책 구매</b><span>9,100원 · EPUB</span></a>
              </div>
              <p class="hbk-note">부크크와 예스24에서 바로 결제합니다 · 종이책 ISBN 979-11-12-39051-6 · 전자책 ISBN 979-11-12-39069-1</p>
            </div>
          </div>
        </section>

        <!-- ② 레위기 강해 완결편 -->
        <section class="hbk-sec" aria-labelledby="hbkSec2">
          <p class="hbk-tag" id="hbkSec2"><span class="n">2</span>이어서 나옵니다 <span class="st">레위기 강해 · 전 4권</span></p>
          <h3 class="hbk-h3">레위기는 한 권으로 끝나지 않습니다</h3>
          <p class="hbk-h3sub">1권에 이어 3권이 전자책으로 먼저 나왔습니다. 종이책은 준비 중이고, 2·4권은 원고를 마무리하고 있습니다.</p>
          <div class="hbk-grid">
            <article class="hbk-card">
              <img src="{{BASE}}img/books/b2.webp" width="440" height="651" loading="lazy" decoding="async" alt="하늘문이 열리는 지성소 (표지)">
              <div>
                <p class="no">제2권</p>
                <h4 class="ti">하늘문이 열리는 지성소</h4>
                <p class="sb">휘장 너머, 은혜의 보좌로</p>
                <p class="cp">다른 불을 드리다 죽은 두 아들, 일 년에 한 번 열리는 휘장. 죄를 가진 사람이 거룩하신 방에 들어가는 길은 속죄일의 피뿐이었습니다.</p>
                <p class="mt">레위기 8~17장 · 25~42강 18편</p>
                <span class="hbk-badge">출간 준비 중</span>
              </div>
            </article>
            <article class="hbk-card">
              <img src="{{BASE}}img/books/b3.webp" width="440" height="651" loading="lazy" decoding="async" alt="하나님의 구속사 시간표, 7절기의 비밀 (표지)">
              <div>
                <p class="no">제3권</p>
                <h4 class="ti">하나님의 구속사 시간표, 7절기의 비밀</h4>
                <p class="sb">유월절·무교절·초실절·오순절·나팔절·대속죄일·초막절</p>
                <p class="cp">하나님의 달력에는 빈 페이지가 없습니다. 일곱 절기는 유대인의 명절표가 아니라, 그분이 만나러 나오시겠다고 정해 두신 시간표입니다.</p>
                <p class="mt">레위기 18~23장 · 43~62강 20편</p>
                <div class="hbk-buy">
                  <a class="hbk-btn" href="https://bookk.co.kr/bookStore/6b1be8b78f6cd23128c71ce4" target="_blank" rel="noopener noreferrer"><b>부크크 전자책</b><span>8,100원 · EPUB</span></a>
                  <a class="hbk-btn alt" href="https://www.yes24.com/product/goods/205922614" target="_blank" rel="noopener noreferrer"><b>예스24 전자책</b><span>8,100원 · EPUB</span></a>
                </div>
                <span class="hbk-badge">전자책 판매 중 · 종이책 준비 중</span>
              </div>
            </article>
            <article class="hbk-card">
              <img src="{{BASE}}img/books/b4.webp" width="440" height="651" loading="lazy" decoding="async" alt="하나님 나라의 자유 (표지)">
              <div>
                <p class="no">제4권</p>
                <h4 class="ti">하나님 나라의 자유</h4>
                <p class="sb">희년의 나팔, 빚진 자의 해방</p>
                <p class="cp">일곱째 달 열흘, 속죄일에 울린 나팔. 빚을 지운다는 선포는 피가 놓인 자리에서 시작되었습니다. 레위기는 ‘너는 내 것이라’로 닫힙니다.</p>
                <p class="mt">레위기 24~27장 · 63~74강 12편</p>
                <span class="hbk-badge">출간 준비 중</span>
              </div>
            </article>
          </div>
        </section>

        <!-- ③ 복음 단행본 -->
        <section class="hbk-sec" aria-labelledby="hbkSec3">
          <p class="hbk-tag" id="hbkSec3"><span class="n">3</span>복음 단행본 <span class="st">조에 생명 · 11강</span></p>
          <div class="hbk-feat">
            <div class="hbk-cv">
              <img class="hbk-cover" src="{{BASE}}img/books/b5.webp" width="440" height="643" loading="lazy" decoding="async" alt="죽었나? 살았나? 복음으로 다시 살다 (표지)">
            </div>
            <div>
              <p class="hbk-kick">대구선교교회 · 2023년 가을 연속 설교</p>
              <h3 class="hbk-t1">죽었나? 살았나?<br>복음으로 다시 살다</h3>
              <p class="hbk-t2">예수 안에 있는 조에 생명 — 로마서 5~8장</p>
              <p class="hbk-copy">물고기를 잔뜩 실었다고 만선이 아닙니다. 빈 배에 예수님이 오르셨기 때문에 만선입니다. 사망을 끌고 온 아담과 생명을 가져오신 그리스도, 두 왕 사이에서 우리가 받은 것이 조에 생명입니다. 아직 연약할 때, 아직 죄인일 때, 아직 원수였을 때 그리스도께서 죽으셨습니다. 각 장은 핵심 세 줄과 대조 도표로 시작하고, 묵상 질문으로 이어집니다.</p>
              <p class="hbk-meta">전 11강 설교 · 신국판 210쪽 · 표지 완성</p>
              <span class="hbk-badge">출간 준비 중</span>
            </div>
          </div>
        </section>

        <!-- ④ 차기 출간 예고 — 룻기 강해 전 4권 -->
        <section class="hbk-sec" aria-labelledby="hbkSec4">
          <p class="hbk-tag" id="hbkSec4"><span class="n">4</span>차기 출간 예고 <span class="st">룻기 강해 · 전 4권 · 65강</span></p>
          <h3 class="hbk-h3">하나님의 시간표가 무너진 집을 다시 세우다</h3>
          <p class="hbk-h3sub">룻기 4장, 단 85절을 65편의 설교로 풀어냈습니다. 『룻기 강해』 전 4권의 앞표지와 뒤표지, 권별 소개 · 레위기 강해 완간 후 순차 출간</p>
          <p class="hbk-quote">룻기 4장, 단 85절을 65편의 설교로 풀어냈습니다. 하나님의 시간표는 흉년에도 멈추지 않았습니다. 율법이 포기한 자리에 복음이 값을 치렀습니다. 과부의 눈물이 왕의 족보가 되었습니다.</p>

          <article class="hbk-vol">
            <div class="hbk-covers">
              <figure>
                <img src="{{BASE}}img/books/r1f.webp" width="440" height="624" loading="lazy" decoding="async" alt="하나님의 시간표 바욤하제(בַּיּוֹם הַזֶּה) — 앞표지">
                <figcaption>앞표지</figcaption>
              </figure>
              <figure>
                <img src="{{BASE}}img/books/r1b.webp" width="440" height="624" loading="lazy" decoding="async" alt="하나님의 시간표 바욤하제(בַּיּוֹם הַזֶּה) — 뒤표지">
                <figcaption>뒤표지</figcaption>
              </figure>
            </div>
            <p class="hbk-kick">룻기 강해 · 제1권</p>
            <h4 class="hbk-volt">하나님의 시간표 바욤하제(בַּיּוֹם הַזֶּה)</h4>
            <p class="hbk-vols">사사시대의 영적 흉년과 '바욤하제' 고엘의 서막</p>
            <p class="hbk-vhook">빵을 찾아 떠난 남자는 무덤을 얻었고, 빈손으로 돌아온 여인에게는 하나님의 시간표가 열렸습니다.</p>
            <p class="hbk-vold">룻기는 사사들이 치리하던 때에 그 땅에 흉년이 들었다는 한 문장으로 시작합니다. 흉년은 밭에서 시작된 재앙이 아니었습니다. 참 왕을 버린 시대였고, 사람마다 자기 소견에 옳은 대로 행하던 사백 년이었습니다. 떡 집이라는 뜻을 가진 베들레헴에서 태어난 엘리멜렉은 그 이름이 하나님은 나의 왕이시라는 고백인데도, 빵 때문에 약속의 땅을 떠나 모압에 거류하였고, 모압에 머문 지 십 년쯤에 두 아들까지 죽어 남은 것은 아내와 며느리뿐이었습니다. 저주받은 땅에서 돌아온 것은 마라 같은 쓴 인생을 안은 나오미와, 그 여인을 붙든 이방 여인 룻이었습니다.</p>
            <p class="hbk-vold">이 책은 룻기 서론 아홉 강과 1장 1~9절 강해 아홉 강을 묶었습니다. 서론은 히브리어 바욤하제, 곧 바로 그 날을 따라갑니다. 구약의 오순절 그 날에 하나님이 시내 산에 내려오셔서 백성과 언약을 맺으셨고, 같은 절기에 성령이 예루살렘에 임하셔서 신약교회가 탄생하였습니다. 그날 제단에 올려진 떡 두 덩이는 구약교회와 신약교회였습니다. 보아스와 룻의 만남도 추수가 끝난 그 절기 안에 있었습니다. 유대인들이 오순절에 룻기를 읽는 전통이 있는데, 룻기서에도 바욤하제가 있기 때문입니다.</p>
            <p class="hbk-vold">하나님의 시간은 카이로스라 합니다. 옷을 지으려 자로 재는 치수처럼 어긋남이 없고, 흉년으로 무너진 집안도 빈손으로 돌아온 여인도 그 치수 위에 놓여 있었습니다. 이방 여인 하나를 구원하시려고 사백 년을 준비하신 하나님의 시간표가, 룻기를 여는 첫 문장에서 이미 돌아가고 있었습니다.</p>
            <p class="hbk-volm">서론 9강 + 룻 1장 1~9강 · 18강</p>
            <span class="hbk-badge">출판 예고 · 레위기 완간 후 순차 출간</span>
          </article>

          <article class="hbk-vol">
            <div class="hbk-covers">
              <figure>
                <img src="{{BASE}}img/books/r2f.webp" width="440" height="624" loading="lazy" decoding="async" alt="어머니의 하나님이 나의 하나님 — 앞표지">
                <figcaption>앞표지</figcaption>
              </figure>
              <figure>
                <img src="{{BASE}}img/books/r2b.webp" width="440" height="624" loading="lazy" decoding="async" alt="어머니의 하나님이 나의 하나님 — 뒤표지">
                <figcaption>뒤표지</figcaption>
              </figure>
            </div>
            <p class="hbk-kick">룻기 강해 · 제2권</p>
            <h4 class="hbk-volt">어머니의 하나님이 나의 하나님</h4>
            <p class="hbk-vols">상남자(깁보르, גִּבּוֹר) 보아스의 은혜</p>
            <p class="hbk-vhook">같은 길에서 두 여인이 갈라졌습니다. 한 사람은 시어머니에게 입을 맞추고 돌아갔고, 한 사람은 그를 붙들고 죽을 자리를 따라갔습니다.</p>
            <p class="hbk-vold">룻기 1장의 끝은 빈 봉투와 같습니다. 남편과 두 아들을 다 잃은 나오미에게 남은 길은 베들레헴 한 곳뿐이었고, 그 길을 따라오는 젊은 며느리는 저주받은 모압 여인이었습니다. 돌아가라고 권하는 시어머니 앞에서 룻은 고백합니다. 어머니의 백성이 나의 백성이 되고 어머니의 하나님이 나의 하나님이 되시리니.</p>
            <p class="hbk-vold">하나님은 그 고백에서 시작하셨습니다. 이방 여인을 아브라함의 딸로 세우시고, 그 고백을 베들레헴의 밭에서 응답하셨습니다. 룻이 나아간 밭은 우연히 엘리멜렉의 친족에게 속한 밭이었고, 마침 그 밭 주인이 들어오는 때였습니다. 성경이 우연하다 하고 마침이라 한 자리에, 하나님의 때와 장소와 만남이 미리 놓여 있었습니다.</p>
            <p class="hbk-vold">이 책은 1장 10~18강과 2장 1~10강을 묶었습니다. 룻과 오르바가 갈라지는 자리, 붙든 자가 살고 입 맞춘 자가 돌아간 자리를 지나 한 사람이 예비되어 있는 밭에 이릅니다. 그 이름은 보아스입니다. 유력한 자, 힘과 재물을 겸한 자, 성경이 용사라 옮긴 깁보르입니다. 그 깁보르가 이방 과부에게 먼저 복을 빌고, 자기 밭에서 이삭을 줍게 하고, 여호와의 날개 아래 보호를 받으러 온 네게 온전한 상을 주시기를 빌었습니다. 헤세드라는 말이 그 사랑의 이름입니다.</p>
            <p class="hbk-vold">나오미가 남편의 고향으로 돌아온 길은 빈손이었습니다. 그러나 하나님은 그 빈손을 채울 사람을 이미 세워 두셨고, 이방 여인이 하나님을 알지 못한 채 들어선 밭은 하나님을 만나게 하는 자리였습니다. 룻이 하나님을 알게 된 것은 어머니의 하나님에서 시작되었습니다.</p>
            <p class="hbk-volm">룻 1장 10~18강 + 2장 1~10강 · 19강</p>
            <span class="hbk-badge">출판 예고 · 레위기 완간 후 순차 출간</span>
          </article>

          <article class="hbk-vol">
            <div class="hbk-covers">
              <figure>
                <img src="{{BASE}}img/books/r3f.webp" width="440" height="624" loading="lazy" decoding="async" alt="율법이 포기한 자리, 복음이 값을 치르다 — 앞표지">
                <figcaption>앞표지</figcaption>
              </figure>
              <figure>
                <img src="{{BASE}}img/books/r3b.webp" width="440" height="624" loading="lazy" decoding="async" alt="율법이 포기한 자리, 복음이 값을 치르다 — 뒤표지">
                <figcaption>뒤표지</figcaption>
              </figure>
            </div>
            <p class="hbk-kick">룻기 강해 · 제3권</p>
            <h4 class="hbk-volt">율법이 포기한 자리, 복음이 값을 치르다</h4>
            <p class="hbk-vols">타작마당의 기다림에서 성문 법정의 속량까지</p>
            <p class="hbk-vhook">율법은 선했습니다. 그러므로 값을 치를 수 없었습니다. 명령 두 개가 서로 다른 곳을 가리켰고, 그 사이에 선 사람은 아무것도 하지 못했습니다.</p>
            <p class="hbk-vold">성문 앞 법정에 두 사람이 마주 섰습니다. 한 사람은 우선권을 가진 친족이었고, 한 사람은 보아스였습니다. 이방 여인 룻을 두고 율법이 할 수 있는 말은 두 가지였습니다. 모압 사람은 여호와의 총회에 들어오지 못한다는 말과, 죽은 자의 이름이 끊어지지 않도록 계대결혼을 행하라는 말입니다. 어느 쪽을 따르든 죄가 되는 자리에서 율법은 침묵했습니다. 그 자리를 채운 것은 계산이었습니다. 나는 내 기업에 손해가 있을까 하여. 그 계산 끝에 그 사람의 이름은 성경에 남지 않았습니다.</p>
            <p class="hbk-vold">이 책은 룻기 3장 열 강과 4장 1~6강을 묶었습니다. 오십 일 동안 보리와 밀을 주운 여인에게 시어머니는 안식할 곳을 구해 주려 하고, 그 계획은 타작마당에서 드러납니다. 목욕하고 기름을 바르고 의복을 입고 내려가되, 주인이 먹고 마시기를 다할 때까지 알리지 않는 기다림이 있었습니다. 룻이 청한 것은 한 남자의 사랑이 아니라 기업 무를 자의 자리, 곧 고엘이었습니다. 옷자락을 펴 종을 덮으소서, 그 한 마디가 이 책의 중심입니다.</p>
            <p class="hbk-vold">보아스는 자기 기업에 손해가 날 것을 알면서 그 자리를 택했습니다. 성문 곁 열 사람의 증인 앞에서 그 선택은 증서가 되었습니다. 값은 그가 치렀고, 그 값 위에 복음이 섰습니다. 나를 위하여가 아니라 너를 위하여 서는 사랑이 여기에서 시작됩니다.</p>
            <p class="hbk-volm">룻 3장 1~10강 + 4장 1~6강 · 16강</p>
            <span class="hbk-badge">출판 예고 · 레위기 완간 후 순차 출간</span>
          </article>

          <article class="hbk-vol">
            <div class="hbk-covers">
              <figure>
                <img src="{{BASE}}img/books/r4f.webp" width="440" height="624" loading="lazy" decoding="async" alt="과부의 눈물이 왕의 족보가 되기까지 — 앞표지">
                <figcaption>앞표지</figcaption>
              </figure>
              <figure>
                <img src="{{BASE}}img/books/r4b.webp" width="440" height="624" loading="lazy" decoding="async" alt="과부의 눈물이 왕의 족보가 되기까지 — 뒤표지">
                <figcaption>뒤표지</figcaption>
              </figure>
            </div>
            <p class="hbk-kick">룻기 강해 · 제4권</p>
            <h4 class="hbk-volt">과부의 눈물이 왕의 족보가 되기까지</h4>
            <p class="hbk-vols">고엘의 완성, 무너진 집에서 피어난 그리스도의 복음</p>
            <p class="hbk-vhook">성경의 족보는 이름을 지우지 않고 남깁니다. 그 명단에는 사람의 눈으로는 지워졌어야 할 이름들이 들어 있습니다.</p>
            <p class="hbk-vold">룻기 4장은 재판 기록으로 시작해 족보로 끝납니다. 성문 곁 열 사람의 증인 앞에서 보아스는 산 것을 그대로 밝히고, 장로들과 백성은 이방 여인을 맞아들인 그 집에 이스라엘의 집을 세운 라헬과 레아의 복을 빌어 줍니다. 그리고 오벳이 태어납니다. 그 아이를 안은 것은 룻이 아니라 나오미였습니다. 마라라고 자기를 불렀던 여인이 손자에서 아들을 얻고, 잃었던 기업과 이름을 되찾습니다.</p>
            <p class="hbk-vold">마지막 다섯 절의 족보에는 열 이름이 있습니다. 베레스, 헤스론, 람, 암미나답, 나손, 살몬, 보아스, 오벳, 이새, 다윗. 팔백육십 년이 이 열 이름 안에 접혀 있고, 그 주인공은 아직 태어나지도 않은 다윗입니다.</p>
            <p class="hbk-vold">예수님의 족보에는 세 여인이 있습니다. 유다의 며느리였던 다말, 여리고의 라합, 모압의 룻. 셋 다 이방 여인이었고, 율법의 눈으로는 메시아의 족보에 오를 수 없는 이름이었습니다. 마태복음 1장은 그 이름들을 지우지 않고 그대로 옮겨 적었습니다. 무너진 집에서 피어난 줄기 하나가 왕의 집이 되고, 그 집에서 그리스도가 나셨습니다.</p>
            <p class="hbk-vold">성경의 족보는 우리를 베들레헴과 골고다 언덕으로 데려갑니다. 열 이름의 끝에서 이름 위에 이름 되신 분을 만나게 됩니다. 누가 이 명단에 올랐는가. 자격이 아니라 선택이고, 값이 아니라 은혜입니다.</p>
            <p class="hbk-vold">---</p>
            <p class="hbk-volm">룻 4장 7~18강 · 12강</p>
            <span class="hbk-badge">출판 예고 · 레위기 완간 후 순차 출간</span>
          </article>
        </section>
      </div>
      <div class="hbk-foot">
        <a class="hbk-cardlink" href="https://jung-sunghun.github.io/JSH/card.html?v=2" target="_blank" rel="noopener noreferrer">🪪 저자 전자 명함 보기</a>
        <button type="button" class="hbk-close" data-hbk-close="1">닫기</button>
      </div>
    </div>
  </div>
</div>
`;

  var CARD =
    '<div class="abk-slot" id="hpBookSlot">' +
      '<button type="button" id="hpBookBtn" aria-haspopup="dialog" aria-controls="hpBookModal"' +
        ' title="정성헌 목사가 펴낸 책과 나올 책을 소개합니다">' +
        '<span class="hb-tag"><b>판매 중</b><i>·</i>차기작 예고</span>' +
        '<span class="hb-mid">' +
          '<img class="hb-cover" src="{{BASE}}img/books/b1.webp" width="440" height="651" alt="" loading="lazy" decoding="async">' +
          '<span class="hb-txt">' +
            '<b class="hb-t1">저자 출간 도서</b>' +
            '<span class="hb-t2">레위기 1·3권 전자책 판매 중 · 2·4권 준비<br>조에생명 · 룻기 전 4권 예고</span>' +
          '</span>' +
        '</span>' +
        '<span class="hb-cta">자세히 보기 <i aria-hidden="true">→</i></span>' +
      '</button>' +
    '</div>';

  var BAR =
    '<div class="abk-barwrap" id="hpBookBar">' +
      '<button type="button" class="abk-bar" aria-haspopup="dialog" aria-controls="hpBookModal"' +
        ' title="정성헌 목사가 펴낸 책과 나올 책을 소개합니다">' +
        '<img class="abk-bc" src="{{BASE}}img/books/b1.webp" width="440" height="651" alt="" loading="lazy" decoding="async">' +
        '<span class="abk-btxt">' +
          '<b class="abk-b1">저자 출간 도서</b>' +
          '<span class="abk-b2">레위기 1·3권 전자책 판매 중 · 2·4권 준비 · 조에생명 · 룻기 전 4권 예고</span>' +
        '</span>' +
        '<span class="abk-bgo">자세히 보기 <i aria-hidden="true">→</i></span>' +
      '</button>' +
    '</div>';

  var PILL =
    '<div class="abk-pillwrap" id="abkPill">' +
      '<button type="button" class="abk-pill" aria-haspopup="dialog" aria-controls="hpBookModal"' +
        ' title="정성헌 목사가 펴낸 책과 나올 책을 소개합니다">' +
        '<img class="abk-pi" src="{{BASE}}img/books/b1.webp" width="440" height="651" alt="" loading="lazy" decoding="async">' +
        '<span class="abk-pl">저자 출간 도서</span>' +
        '<i class="abk-pa" aria-hidden="true">→</i>' +
      '</button>' +
    '</div>';

  function fill(s) { return s.split('{{BASE}}').join(BASE); }

  /* ── 스타일·안내 창을 문서에 붙인다 ───────────────────────────────────── */
  var st = document.createElement('style');
  st.id = 'abkStyle';
  st.textContent = CSS;
  document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.innerHTML = fill(MODAL);
  var modal = wrap.firstElementChild;
  if (modal) document.body.appendChild(modal);

  /* ── 자리 잡기 ───────────────────────────────────────────────────────── */
  function childOf(host, sel) {
    var n = host.querySelector(sel);
    while (n && n.parentNode !== host) n = n.parentNode;
    return n;
  }

  /* 머리 글과 카드만 한 줄(.abk-top)로 묶는다.
     나눔 자리(data-stop·data-split) 뒤의 내용은 상자 안 원래 자리에 그대로 두므로
     서고의 grid·flex 배치와 뒤따르는 카드·표·목차의 폭을 건드리지 않는다. */
  function mountCard(host, slot) {
    var stop = CFG.stop ? childOf(host, CFG.stop) : null;
    var splitAt = CFG.split ? childOf(host, CFG.split) : null;
    var boundary = splitAt || stop;      /* data-split 이 있으면 그 자식부터 전폭 */
    var keep = CFG.keep ? childOf(host, CFG.keep) : null;
    var top = document.createElement('div');
    top.className = 'abk-top';
    var left = document.createElement('div');
    left.className = 'abk-left';
    var kids = [].slice.call(host.children), moved = 0, i, k;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      if (boundary && (k === boundary || k.contains(boundary))) break;
      left.appendChild(k);
      moved++;
    }
    if (!moved) return false;   /* 나눌 자리가 첫 자식이면 그냥 둔다 */
    host.insertBefore(top, host.firstChild);
    top.appendChild(left);
    top.appendChild(slot);
    if (keep && keep.parentNode === host) {   /* 오른쪽 끝 단추 묶음 (기독교강요 등) */
      keep.classList.add('abk-keep');
      top.appendChild(keep);
      host.classList.add('abk-haskeep');
    }
    if (splitAt) host.classList.add('abk-split');
    if (CFG.width) host.style.setProperty('--abk-w', CFG.width);
    return true;
  }

  function mountPill(host, slot) {
    var where = CFG.before ? childOf(host, CFG.before) : null;
    if (where) host.insertBefore(slot, where);
    else host.appendChild(slot);
    return true;
  }

  /* 머리 글 아래, 멈춤 지점 앞에 슬림 띠를 끼운다 — 오른쪽 위 고정 단추를 피한다 */
  function mountBar(host) {
    var stop = CFG.stop ? childOf(host, CFG.stop) : null;
    var box = document.createElement('div');
    box.innerHTML = fill(BAR);
    var bar = box.firstElementChild;
    if (!bar) return false;
    if (stop) host.insertBefore(bar, stop); else host.appendChild(bar);
    return true;
  }

  function mount() {
    var host = CFG.host ? document.querySelector(CFG.host) : null;
    if (!host) return false;

    if (CFG.mode === 'pill') {
      if (document.getElementById('abkPill')) return true;
      var ph = document.createElement('div');
      ph.innerHTML = fill(PILL);
      var ps = ph.firstElementChild;
      var phost = CFG.pillHost ? document.querySelector(CFG.pillHost) : host;
      if (!phost) return false;
      mountPill(phost, ps);
      window.__abkPill = ps;
      return true;
    }

    if (CFG.mode === 'bar') {
      if (document.getElementById('hpBookBar')) return true;
      return mountBar(host);
    }

    if (host.querySelector('#hpBookBtn')) return true;
    if (host.querySelector('.abk-top > #hpBookSlot')) return true;

    var box = document.createElement('div');
    box.innerHTML = fill(CARD);
    var slot = box.firstElementChild;
    if (!mountCard(host, slot)) return false;
    return true;
  }

  /* ── 안내 창 열기·닫기 ──────────────────────────────────────────────── */
  function wire() {
    var ad = document.getElementById('hpBookBtn') ||
             document.querySelector('#hpBookBar .abk-bar') ||
             (window.__abkPill ? window.__abkPill.querySelector('.abk-pill') : null);
    var box = document.getElementById('hpBookModal');
    if (!ad || !box || ad.getAttribute('data-abk-wired')) return;
    ad.setAttribute('data-abk-wired', '1');
    var scroll = box.querySelector('.hbk-scroll');
    var bodyBox = box.querySelector('.hbk-body');
    var lastFocus = null, prevHtml = '', prevBody = '';

    function isOpen() { return box.classList.contains('hbk-on'); }
    function open() {
      if (isOpen()) return;
      lastFocus = document.activeElement;
      prevHtml = document.documentElement.style.overflow;
      prevBody = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      box.classList.add('hbk-on');
      box.setAttribute('aria-hidden', 'false');
      if (bodyBox) bodyBox.scrollTop = 0;
      var f = box.querySelector('.hbk-x');
      if (f && f.focus) f.focus();
    }
    function close() {
      if (!isOpen()) return;
      box.classList.remove('hbk-on');
      box.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    ad.addEventListener('click', function (e) { e.preventDefault(); open(); });
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (t === box || t === scroll) { e.preventDefault(); close(); return; }
      while (t && t !== box) {
        if (t.getAttribute && t.getAttribute('data-hbk-close')) { e.preventDefault(); close(); return; }
        t = t.parentNode;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
        e.preventDefault(); e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        close(); return;
      }
      if (e.key === 'Tab') {
        var f = box.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }, true);
    window.hpBookOpen = open; window.hpBookClose = close;
  }

  function boot() {
    if (mount()) { wire(); }
    else {
      /* 아직 화면이 그려지지 않았으면 조금 기다렸다 다시 */
      var tries = 0;
      var t = setInterval(function () {
        if (mount()) { wire(); clearInterval(t); }
        else if (++tries > 12) clearInterval(t);
      }, 250);
    }
    if (CFG.watch) {
      var w = document.querySelector(CFG.watch);
      if (w && window.MutationObserver) {
        new MutationObserver(function () {
          setTimeout(function () {
            if (CFG.mode === 'pill') { if (!document.getElementById('abkPill')) { window.__abkPill = null; mount(); } }
            else if (CFG.mode === 'bar') { if (!document.getElementById('hpBookBar')) mount(); }
            else if (!document.getElementById('hpBookBtn')) mount();
            wire();
          }, 30);
        }).observe(w, { childList: true });
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
