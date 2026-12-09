/* ═══════════════════════════════════════════════════════════════════════
   저자 출간 도서 — 노란 카드 단추와 안내 창 (모든 서고 공통)
   ─────────────────────────────────────────────────────────────────────
   목회서고 대문(공유/index.html)에서 확정한 디자인·문구·표지를 그대로
   옮겨, 모든 서고가 같은 카드와 같은 안내 창을 쓰도록 한 파일로 모았습니다.

   붙이는 법 — 서고 HTML 끝에 한 줄:

     <script src="./js/author-books.js?v=20261209a"
             data-host="header.hero .wrap" data-stop=".statrow" defer></script>

   · data-host      카드를 넣을 머리(제목) 상자 — 이 상자 안의 앞쪽 자식들이
                    왼쪽 글이 되고, 노란 카드는 그 오른쪽에 선다.
                    카드는 제 높이(약 150px)를 지키고 왼쪽 글의 아랫선에 맞춘다.
   · data-stop      이 자식부터는 카드 아래로 내린다 (생략하면 모든 자식이 왼쪽)
   · data-split     이 자식부터는 카드 아래로 내려 화면 전폭을 쓴다 — 카드는 제목 옆
                    오른쪽 위에 올라가고, 소개 글은 그 아래 전폭으로 흐른다
                    (긴 소개 글이 카드에 밀려 줄줄이 길어지는 서고에 쓴다)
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
   왼쪽 글 위쪽 옆은 숨 쉬는 여백으로 비워 둔다 */
.abk-host{display:grid;grid-template-columns:minmax(0,1fr) min(var(--abk-w,424px),46%);
  column-gap:26px;align-items:start}
.abk-left{grid-column:1;grid-row:1;min-width:0}
.abk-slot{grid-column:2;grid-row:1;display:flex;align-items:flex-end;align-self:end;min-width:0;margin:0}
.abk-host>*{grid-column:1}
.abk-host>.abk-slot{grid-column:2}
.abk-host>*:not(.abk-left):not(.abk-slot){grid-row:auto}
.abk-host.abk-haskeep{grid-template-columns:minmax(0,1fr) min(var(--abk-w,424px),46%) auto}
.abk-host>.abk-keep{grid-column:3;grid-row:1;align-self:start;justify-self:end}

/* ── data-split 화면 — 카드는 제목 옆 오른쪽 위로, 소개 글은 그 아래 전폭 ──
   왼쪽 제목 줄에 카드를 나란히 올리고, 소개 글은 두 칸을 모두 쓰는 아랫줄로 내려
   글이 카드에 밀려 길어지지 않게 한다 */
.abk-host.abk-split{align-items:start}
.abk-host.abk-split>.abk-slot{align-self:start}
.abk-host.abk-split>.abk-wide{grid-column:1/-1;grid-row:2;min-width:0}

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
  .abk-host{grid-template-columns:minmax(0,1fr) min(var(--abk-w,408px),46%);column-gap:20px}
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
  .abk-host{grid-template-columns:minmax(0,1fr);row-gap:14px}
  .abk-left,.abk-host>*{grid-column:1;grid-row:auto}
  .abk-left{order:1}
  .abk-host>.abk-slot{order:2;grid-column:1;grid-row:auto;align-self:start;display:block}
  .abk-host>*:not(.abk-left):not(.abk-slot){order:3}
  .abk-host.abk-split>.abk-left{align-self:auto}
  .abk-host.abk-split>.abk-wide{grid-column:1;grid-row:auto;order:2}
  .abk-host.abk-split>.abk-slot{order:3}
  .abk-host.abk-haskeep{grid-template-columns:minmax(0,1fr)}
  .abk-host>.abk-keep{grid-column:1;grid-row:auto;order:3;justify-self:start;align-self:auto}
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
  #hpBookModal .hbk-grid{grid-template-columns:1fr;gap:10px}
  #hpBookModal .hbk-card{display:grid;grid-template-columns:84px 1fr;gap:11px;align-items:start}
  #hpBookModal .hbk-card img{width:84px;max-height:124px;margin:0;box-shadow:0 3px 10px rgba(60,25,20,.16)}
  #hpBookModal .hbk-card .no{margin-top:1px}
  #hpBookModal .hbk-next{padding:16px 16px 15px}
  #hpBookModal .hbk-next h4{font-size:1.08em}
  #hpBookModal .hbk-next .heb{font-size:1.9em;top:4px;right:10px}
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
              <div class="hbk-buy">
                <a class="hbk-btn" href="https://bookk.co.kr/bookStore/6b11c03238e4043186eaf757" target="_blank" rel="noopener noreferrer"><b>종이책 구매</b><span>25,600원 · 414쪽</span></a>
                <a class="hbk-btn alt" href="https://bookk.co.kr/bookStore/6b11c087fe19b875c2632c1e" target="_blank" rel="noopener noreferrer"><b>전자책 구매</b><span>9,100원 · EPUB</span></a>
              </div>
              <p class="hbk-note">부크크 서점에서 바로 결제합니다 · 종이책 ISBN 979-11-12-39051-6 · 전자책 ISBN 979-11-12-39069-1</p>
            </div>
          </div>
        </section>

        <!-- ② 레위기 강해 완결편 -->
        <section class="hbk-sec" aria-labelledby="hbkSec2">
          <p class="hbk-tag" id="hbkSec2"><span class="n">2</span>이어서 나옵니다 <span class="st">레위기 강해 · 전 4권</span></p>
          <h3 class="hbk-h3">레위기는 한 권으로 끝나지 않습니다</h3>
          <p class="hbk-h3sub">1권에 이어 2·3·4권이 같은 강단의 언어로 이어집니다. 표지는 확정되었고 원고를 마무리하고 있습니다.</p>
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
                <span class="hbk-badge">출간 준비 중</span>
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

        <!-- ④ 차기 출간 예고 -->
        <section class="hbk-sec" aria-labelledby="hbkSec4">
          <p class="hbk-tag" id="hbkSec4"><span class="n">4</span>차기 출간 예고 <span class="st">룻기 강해 · 전 4권 예정</span></p>
          <div class="hbk-next">
            <span class="heb" aria-hidden="true">רוּת</span>
            <h4>구약의 사도행전, 룻기</h4>
            <p class="sb">총 65강 · 전 4권 출간 예정</p>
            <p class="cp">사사들이 치리하던 때, 그 땅에 흉년이 들었습니다. 떡집이라 불리던 베들레헴에 빵이 떨어지고, 한 가문이 모압에서 모두 무너집니다. 그 어둠 속에서 하나님은 ‘바욤 하제(바로 그 날)’를 정해 두시고, 이방 여인 룻과 기업을 무르는 자(고엘) 보아스를 통해 다윗과 그리스도의 족보를 이어 가십니다. 영적 흉년의 시대에 다시 읽는 구속사의 사도행전입니다.</p>
            <p class="mt">레위기 강해 완간 후 이어집니다 · 서론 9강, 룻기 1장 18강, 2장 10강, 3장 10강, 4장 18강</p>
          </div>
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
            '<span class="hb-t2">레위기 1권 판매 중<br>2~4권 · 조에생명 · 룻기 65강 예고</span>' +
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
          '<span class="abk-b2">레위기 1권 판매 중 · 2~4권 · 조에생명 · 룻기 65강 예고</span>' +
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

  function mountCard(host, slot) {
    var stop = CFG.stop ? childOf(host, CFG.stop) : null;
    var splitAt = CFG.split ? childOf(host, CFG.split) : null;
    var left = document.createElement('div');
    left.className = 'abk-left';
    var wide = null;
    var kids = [].slice.call(host.children), moved = 0, i, k;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      if (stop && (k === stop || k.contains(stop))) break;
      if (splitAt && !wide && (k === splitAt || k.contains(splitAt))) {
        wide = document.createElement('div');
        wide.className = 'abk-wide';
      }
      if (wide) { wide.appendChild(k); continue; }
      left.appendChild(k);
      moved++;
    }
    if (!moved) {   /* 나눌 자리가 첫 자식이면 되돌리고 그냥 둔다 */
      if (wide) { while (wide.firstChild) host.appendChild(wide.firstChild); }
      return false;
    }
    host.insertBefore(left, host.firstChild);
    host.classList.add('abk-host');
    if (wide) { host.appendChild(wide); host.classList.add('abk-split'); }
    if (CFG.keep) {
      var keep = childOf(host, CFG.keep);
      if (keep) { keep.classList.add('abk-keep'); host.classList.add('abk-haskeep'); }
    }
    if (CFG.width) host.style.setProperty('--abk-w', CFG.width);
    host.appendChild(slot);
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
    if (host.classList.contains('abk-host') && host.querySelector('#hpBookSlot')) return true;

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
