/* ═══════════════════════════════════════════════════════════════════════
   목회서고(書庫) 공통 — 교리설교 🎰 카운터 · 방명록
   ─────────────────────────────────────────────────────────────────────
   · 카운터 : 교리설교 1~27번 주제마다 그 주제 안의 어느 부서든
              (장년·청년·중고등·유년·유치) 설교를 열거나 링크를 복사·보내면
              +1 하여 「🎰 000」 배지로 합산 횟수를 보여 준다.
   · 방명록 : 오른쪽 위 「글쓰기」 — 방문객은 자기 글만 쓰고 남의 글은 못 본다.
              운영자 열쇠를 아는 이만 「운영자 열람」에서 전체 글을 최신순으로 본다.
   · 방문   : 서고마다 한 번 열 때마다 그 서고의 방문 횟수가 +1 된다.
              통계는 운영자 열쇠를 넣은 「운영자 열람」 안에서만 보인다.
   · 저장소 : 구글 스프레드시트 「목회서고_방명록_및_카운터」
              (Google Apps Script 웹앱이 기록·집계를 맡는다)
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var API = 'https://script.google.com/macros/s/AKfycbyUwSi-1Ad5aFbvVNaZasCd2YxOBV7PzT87y9aWQjf3y_FilUOvYuPjQQxKD9G4x66_CA/exec';  /* 배포된 Apps Script 웹앱 주소 */
  var READY = API && API.indexOf('http') === 0;

  /* 「글쓰기」 단추 없이 방문만 세는 서고(문서뷰어 같은 도구 화면)
     — <script ... data-mhb="visit"> 또는 <body data-mhb="visit"> 로 지정한다. */
  var SELF = document.currentScript;
  var VISIT_ONLY = !!(SELF && SELF.getAttribute && /(^|\s)visit(\s|$)/.test(SELF.getAttribute('data-mhb') || ''));
  function visitOnly() {
    if (VISIT_ONLY) return true;
    var b = document.body;
    return !!(b && b.getAttribute && /(^|\s)visit(\s|$)/.test(b.getAttribute('data-mhb') || ''));
  }

  /* ── 작은 도구 ─────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad3(n) {
    n = Number(n) || 0;
    if (n > 999) return String(n);
    return ('00' + n).slice(-3);
  }
  function p2(n) { n = Number(n) || 0; return (n < 10 ? '0' : '') + n; }
  /* 시트에는 날짜값으로 들어가 돌아올 때 영문 Date 문자열이 된다 — 늘 「2026-11-26 04:53」 꼴로 */
  function fmtAt(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return '';
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/);
    if (m) return m[1] + '-' + p2(m[2]) + '-' + p2(m[3]) + ' ' + p2(m[4]) + ':' + m[5];
    var d = new Date(s);
    if (!isNaN(d.getTime())) {
      return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) +
        ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
    }
    return s;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* 주제 키(trinity) → 주제 번호(1). 이미 번호면 그대로. */
  function noOfTopic(k) {
    k = String(k == null ? '' : k).trim();
    if (!k) return '';
    var t = (window.DOCTRINE && window.DOCTRINE.topics) ? window.DOCTRINE.topics[k] : null;
    if (t && t.no) return String(t.no);
    if (/^[0-9]+$/.test(k)) return String(parseInt(k, 10));
    var order = (window.DOCTRINE && window.DOCTRINE.order) || [];
    for (var i = 0; i < order.length; i++) {
      var x = window.DOCTRINE.topics[order[i]];
      if (x && (x.name === k || String(x.en || '').toLowerCase() === k.toLowerCase())) return String(x.no);
    }
    return '';
  }

  /* ── 서고별 방문 카운터 — 어느 서고인지 알아보는 표 ─────────────────── */
  /* 파일 이름(폴더까지) → [키, 서고 이름]. 키는 영문 소문자·숫자·점·붙임표만. */
  var VISIT_MAP = {
    '공유/index.html': ['mokhoe-home', '목회서고(書庫) 대문'],
    /* 전자 명함 — 화면에는 아무 표시 없이 방문만 조용히 센다(card.html의 data-mhb="visit") */
    'card.html': ['bizcard', '정성헌 목사 전자 명함'],
    '공유/1.모세오경.html': ['bib-1', '성경주석서고 · 구약1 모세오경'],
    '공유/2.역사서.html': ['bib-2', '성경주석서고 · 구약2 역사서'],
    '공유/3.시가서.html': ['bib-3', '성경주석서고 · 구약3 시가서'],
    '공유/4.대선지서.html': ['bib-4', '성경주석서고 · 구약4 대선지서'],
    '공유/5.소선지서.html': ['bib-5', '성경주석서고 · 구약5 소선지서'],
    '공유/6.복음서·사도행전.html': ['bib-6', '성경주석서고 · 신약1 복음서·사도행전'],
    '공유/7.바울서신.html': ['bib-7', '성경주석서고 · 신약2 바울서신'],
    '공유/8.일반서신·계시록.html': ['bib-8', '성경주석서고 · 신약3 일반서신·계시록'],
    '공유/성경주석.html': ['bib-index', '성경주석서고 입구'],
    '공유/신앙고백.html': ['conf', '신앙고백서고(書庫)'],
    '공유/기독교강요.html': ['calvin', '칼빈 기독교강요'],
    '공유/기독교강요그래프.html': ['calvin-map', '칼빈 강요 색인지도'],
    '공유/원어성경그래프.html': ['orig-map', '원어성경 용어매핑'],
    '공유/개역개정그래프.html': ['kor-map', '한글성경 용어매핑'],
    '공유/신학지남.html': ['shin', '신학지남서고(書庫)'],
    '공유/설교그래프.html': ['sermon', '개인서고 · 설교그래프'],
    '공유/설교_주제_지도.html': ['sermon-topicmap', '개인서고 · 설교 주제 지도'],
    '공유/유틸.html': ['util', '유틸·도구 방'],
    '공유/문서뷰어.html': ['docview', '만능 문서뷰어'],
    '공유/유사종교.html': ['similar', '유사종교서고(書庫)'],
    'similar-religions/index.html': ['similar-old', '유사종교서고 · 예전 주소'],
    '공유/윷놀이.html': ['yut', '그늘진 오두막 · 윷놀이'],
    '공유/관제판.html': ['board', '목회서고 작업 관제판'],
    '공유/구약역사서고.html': ['ot-history', '구약역사서고(書庫) 대문'],
    '공유/신약역사서고.html': ['nt-history', '신약역사서고(書庫) 대문'],
    '공유/bible-map-library.html': ['biblemap-home', '성경지도서고(書庫) 대문'],
    '공유/bible-map-hall-1-chronicon.html': ['biblemap-hall1', '성경지도서고 · 제1관 고대 제국과 연대'],
    '공유/bible-map-hall-2-patriarchs-exodus.html': ['biblemap-hall2', '성경지도서고 · 제2관 족장·출애굽의 땅'],
    '공유/bible-map-hall-3-conquest-tribes.html': ['biblemap-hall3', '성경지도서고 · 제3관 정복과 12지파의 땅'],
    '공유/bible-map-hall-4-kingdom-prophets.html': ['biblemap-hall4', '성경지도서고 · 제4관 왕국과 선지자의 땅'],
    '공유/bible-map-hall-5-gospel-land.html': ['biblemap-hall5', '성경지도서고 · 제5관 복음의 땅'],
    '공유/bible-map-hall-6-early-church-martyrs.html': ['biblemap-hall6', '성경지도서고 · 제6관 초대교회와 순교의 땅'],
    '공유/bible-map-annex-1-gospel-canon.html': ['biblemap-annex1', '성경지도서고 · 별관 1 복음서 카논 표'],
    '공유/bible-map-annex-2-old-maps.html': ['biblemap-annex2', '성경지도서고 · 별관 2 세계 도서관 고지도·사본실'],
    '공유/bible-map-annex-3-later-chronicles.html': ['biblemap-annex3', '성경지도서고 · 별관 3 후계 연대기·고대 기독교 지리관'],
    '공유/bible-map-annex-4-east-rome-chronicles.html': ['biblemap-annex4', '성경지도서고 · 별관 4 고대 동방·로마 연대기실'],
    '공유/patristic-library.html': ['patristic-home', '교부시대서고(書庫) 대문'],
    '공유/patristic-hall-1-apologetics.html': ['patristic-hall1', '교부시대서고 · 제1관 변증관'],
    '공유/patristic-hall-2-chrysostom.html': ['patristic-hall2', '교부시대서고 · 제2관 요한 크리소스토무스관'],
    '공유/patristic-hall-3-cappadocian-western.html': ['patristic-hall3', '교부시대서고 · 제3관 카파도키아·서방 교부 설교관'],
    '공유/patristic-hall-4-eastern-syriac.html': ['patristic-hall4', '교부시대서고 · 제4관 동방·시리아 교부 설교관'],
    '공유/patristic-hall-5-watchtower.html': ['patristic-h5-watchtower', '교부시대서고 · 제5관 파수관(把守館)'],
    '공유/patristic-hall-1-porphyry-against-christians.html': ['patristic-h1-porphyry', '교부시대서고 · 제1관 포르피리오스 70% 대역'],
    '공유/patristic-hall-1-julian-against-galileans.html': ['patristic-h1-julian', '교부시대서고 · 제1관 율리아누스 70% 대역'],
    '공유/patristic-hall-1-cyril-against-julian.html': ['patristic-h1-cyril', '교부시대서고 · 제1관 키릴로스 70% 대역'],
    '공유/patristic-hall-1-eusebius-against-hierocles.html': ['patristic-h1-hierocles', '교부시대서고 · 제1관 히에로클레스 반박 70% 대역'],
    '공유/patristic-hall-1-eusebius-demonstration-book-1.html': ['patristic-h1-de', '교부시대서고 · 제1관 복음의 증거 1권 70% 대역'],
    '공유/patristic-hall-1-eusebius-preparation-book-1.html': ['patristic-h1-pe', '교부시대서고 · 제1관 복음의 준비 1권 70% 대역'],
    '공유/patristic-hall-1-eusebius-theophania-book-1.html': ['patristic-h1-theophania', '교부시대서고 · 제1관 테오파니아 1권 70% 대역'],
    '공유/patristic-hall-1-aristides-apology.html': ['patristic-h1-aristides', '교부시대서고 · 제1관 아리스티데스 변증서 70% 대역'],
    '공유/patristic-hall-1-ephrem-against-mani.html': ['patristic-h1-ephraim-mani', '교부시대서고 · 제1관 에프렘 마니 반박 70% 대역'],
    '공유/patristic-hall-1-manuel-ii-dialogue-7.html': ['patristic-h1-manuel', '교부시대서고 · 제1관 마누엘 2세 제7대화 70% 대역'],
    '공유/patristic-hall-1-timothy-dialogue.html': ['patristic-h1-timothy', '교부시대서고 · 제1관 티모테오스 1세 변증서 70% 대역'],
    '공유/patristic-hall-1-macarius-apocriticus.html': ['patristic-h1-macarius', '교부시대서고 · 제1관 마카리오스 아포크리티코스 70% 대역'],
    '공유/patristic-hall-1-athenagoras-plea.html': ['patristic-h1-athenagoras', '교부시대서고 · 제1관 아테나고라스 청원서 70% 대역'],
    '공유/patristic-hall-1-tertullian-apology.html': ['patristic-h1-tertullian', '교부시대서고 · 제1관 테르툴리아누스 변증론 70% 대역'],
    '공유/patristic-hall-1-augustine-city-of-god-book-1.html': ['patristic-h1-augustine', '교부시대서고 · 제1관 아우구스티누스 신국론 1권 70% 대역'],
    '공유/patristic-hall-1-justin-dialogue-trypho.html': ['patristic-h1-trypho', '교부시대서고 · 제1관 유스틴 트리포와의 대화 70% 대역'],
    '공유/patristic-hall-1-origen-contra-celsum.html': ['patristic-h1-celsus', '교부시대서고 · 제1관 오리게네스 켈수스 반박 70% 대역'],
    '공유/patristic-hall-1-justin-first-apology.html': ['patristic-h1-justin1', '교부시대서고 · 제1관 유스틴 제1변증서 70% 대역'],
    '공유/patristic-hall-2-chrysostom-rich-man-lazarus.html': ['patristic-h2-lazarus', '교부시대서고 · 제2관 크리소스토무스 부자와 나사로 70% 대역'],
    '공유/patristic-hall-2-chrysostom-against-jews-1.html': ['patristic-h2-jews1', '교부시대서고 · 제2관 크리소스토무스 유대인 반박 1부 70% 대역'],
    '공유/patristic-hall-2-chrysostom-against-jews-2.html': ['patristic-h2-jews2', '교부시대서고 · 제2관 크리소스토무스 유대인 반박 2부 70% 대역'],
    '공유/patristic-hall-2-chrysostom-first-sermon.html': ['patristic-h2-firstsermon', '교부시대서고 · 제2관 크리소스토무스 첫 설교 70% 대역'],
    '공유/patristic-hall-2-chrysostom-theatres-circus.html': ['patristic-h2-theatres', '교부시대서고 · 제2관 크리소스토무스 극장과 서커스 70% 대역'],
    '공유/patristic-hall-2-chrysostom-kalends.html': ['patristic-h2-kalendas', '교부시대서고 · 제2관 크리소스토무스 1월의 칼렌다이 70% 대역'],
    '공유/patristic-hall-2-chrysostom-nativity-sermon-2.html': ['patristic-h2-christmas2', '교부시대서고 · 제2관 크리소스토무스 성탄 설교 2 70% 대역'],
    '공유/patristic-hall-2-chrysostom-matthew-homily-1.html': ['patristic-h2-matt', '교부시대서고 · 제2관 크리소스토무스 마태복음 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-john-homily-1.html': ['patristic-h2-john', '교부시대서고 · 제2관 크리소스토무스 요한복음 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-ephesians-homily-1.html': ['patristic-h2-eph', '교부시대서고 · 제2관 크리소스토무스 에베소서 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-philippians-homily-1.html': ['patristic-h2-phil', '교부시대서고 · 제2관 크리소스토무스 빌립보서 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-after-earthquake.html': ['patristic-h2-earthquake', '교부시대서고 · 제2관 크리소스토무스 지진 후에 70% 대역'],
    '공유/patristic-hall-2-chrysostom-romans-homily-1.html': ['patristic-h2-romans', '교부시대서고 · 제2관 크리소스토무스 로마서 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-1corinthians-homily-1.html': ['patristic-h2-cor1', '교부시대서고 · 제2관 크리소스토무스 고린도전서 설교 1 70% 대역'],
    '공유/patristic-hall-2-chrysostom-saints-panegyric-43.html': ['patristic-h2-collection', '교부시대서고 · 제2관 크리소스토무스 성도를 위한 연보 43 70% 대역'],
    '공유/patristic-hall-2-chrysostom-almsgiving-homily-19.html': ['patristic-h2-alms', '교부시대서고 · 제2관 크리소스토무스 구제와 위선 (마 19편) 70% 대역'],
    '공유/patristic-hall-2-chrysostom-priesthood-book-1.html': ['patristic-h2-priest1', '교부시대서고 · 제2관 크리소스토무스 사제직에 관하여 1부 (1–3권) 70% 대역'],
    '공유/patristic-hall-2-chrysostom-priesthood-book-2.html': ['patristic-h2-priest2', '교부시대서고 · 제2관 크리소스토무스 사제직에 관하여 2부 (4–6권) 70% 대역'],
    '공유/patristic-hall-2-chrysostom-statues-homilies.html': ['patristic-h2-statues', '교부시대서고 · 제2관 크리소스토무스 동상 사건 설교 (2·21편) 70% 대역'],
    '공유/patristic-hall-3-asterius-rich-man-lazarus.html': ['patristic-h3-asterius', '교부시대서고 · 제3관 아스테리오스 부자와 나사로 70% 대역'],
    '공유/patristic-hall-3-gregory-thaumaturgus-incarnation.html': ['patristic-h3-thaumaturgus', '교부시대서고 · 제3관 기적자 그레고리오스 성육신 설교 70% 대역'],
    '공유/patristic-hall-3-basil-holy-baptism.html': ['patristic-h3-baptism', '교부시대서고 · 제3관 대 바실리오스 거룩한 세례 70% 대역'],
    '공유/patristic-hall-3-gregory-against-julian-1.html': ['patristic-h3-julian', '교부시대서고 · 제3관 그레고리오스 율리아누스 반박 1 70% 대역'],
    '공유/patristic-hall-3-chromatius-matthew-prologue.html': ['patristic-h3-chromatius', '교부시대서고 · 제3관 크로마티우스 마태오 서문 70% 대역'],
    '공유/patristic-hall-3-basil-hexaemeron.html': ['patristic-h3-hexaemeron', '교부시대서고 · 제3관 대 바실리오스 헥사에메론 70% 대역'],
    '공유/patristic-hall-3-gregory-theological-orations.html': ['patristic-h3-orations', '교부시대서고 · 제3관 그레고리오스 신학 연설 29·30·31 70% 대역'],
    '공유/patristic-hall-3-augustine-john-tractate-26.html': ['patristic-h3-aug-john', '교부시대서고 · 제3관 아우구스티누스 요한복음 강해 26편 70% 대역'],
    '공유/patristic-hall-3-augustine-psalm-85.html': ['patristic-h3-aug-psalm', '교부시대서고 · 제3관 아우구스티누스 시편 85편 강해 70% 대역'],
    '공유/patristic-hall-3-basil-holy-spirit.html': ['patristic-h3-holyspirit', '교부시대서고 · 제3관 대 바실리오스 성령론 70% 대역'],
    '공유/patristic-hall-3-leo-nativity-sermon.html': ['patristic-h3-leo', '교부시대서고 · 제3관 대 레오 성탄 설교 21·22 70% 대역'],
    '공유/patristic-hall-4-emesa-passion-death.html': ['patristic-h4-eusebius', '교부시대서고 · 제4관 에메사의 에우세비우스 주님의 고난과 죽음 70% 대역'],
    '공유/patristic-hall-4-severian-genesis-homily-1.html': ['patristic-h4-severian', '교부시대서고 · 제4관 세베리아노스 창세기 설교 1 70% 대역'],
    '공유/patristic-hall-4-jacob-serugh-eucharist.html': ['patristic-h4-jacob', '교부시대서고 · 제4관 세루그의 야곱 성찬 설교 70% 대역'],
    '공유/patristic-hall-4-philoxenus-monastic-homily-1.html': ['patristic-h4-philoxenus', '교부시대서고 · 제4관 필록세누스 수도 설교 1 70% 대역'],
    '공유/patristic-hall-4-severus-maccabees-homily-52.html': ['patristic-h4-severus', '교부시대서고 · 제4관 세베루스 마카비 설교 52 70% 대역'],
    '공유/patristic-hall-4-ephrem-paradise-hymns.html': ['patristic-h4-ephrem-paradise', '교부시대서고 · 제4관 에프렘 천국 찬가 70% 대역'],
    '공유/patristic-hall-4-aphrahat-demonstration-2-love.html': ['patristic-h4-aphrahat2', '교부시대서고 · 제4관 아프라하트 증명서 2 사랑 70% 대역'],
    '공유/patristic-hall-4-aphrahat-demonstration-7-penitents.html': ['patristic-h4-aphrahat7', '교부시대서고 · 제4관 아프라하트 증명서 7 회개 70% 대역'],
    '공유/patristic-hall-4-aphrahat-demonstration-1-faith.html': ['patristic-h4-aphrahat1', '교부시대서고 · 제4관 아프라하트 증명서 1 믿음 70% 대역'],
    '공유/patristic-hall-4-aphrahat-demonstration-21-persecution.html': ['patristic-h4-aphrahat21', '교부시대서고 · 제4관 아프라하트 증명서 21 박해 70% 대역'],
    '공유/patristic-hall-4-ephrem-nativity-hymns.html': ['patristic-h4-ephrem-nativity', '교부시대서고 · 제4관 에프렘 성탄 찬가 70% 대역'],
    '공유/patristic-hall-4-ephrem-epiphany-hymns.html': ['patristic-h4-ephrem-epiphany', '교부시대서고 · 제4관 에프렘 주현절 찬가 70% 대역'],
    '공유/patristic-hall-4-ephrem-nisibene-hymns.html': ['patristic-h4-ephrem-nisibis', '교부시대서고 · 제4관 에프렘 니시비스 찬가 70% 대역'],
    '공유/유대분봉왕헤롯실록.html': ['herod-dynasty', '신약역사 · 유대 분봉왕과 헤롯 가문 실록'],
    '공유/예수공생애노정기.html': ['jesus-ministry', '신약역사 · 예수 공생애 노정기'],
    '공유/사복음서사건대조총람.html': ['four-gospels', '신약역사 · 사복음서 사건 대조총람'],
    '공유/예루살렘교회행전.html': ['nt-jerusalem-church', '신약역사 · 예루살렘 교회 행전'],
    '공유/바울선교노정기.html': ['nt-paul-journeys', '신약역사 · 바울 선교 노정기'],
    '공유/서신서현장배경실록.html': ['nt-epistle-setting', '신약역사 · 서신서 현장 배경실록'],
    '공유/요한계시록일곱교회.html': ['nt-seven-churches', '신약역사 · 요한계시록과 일곱 교회'],
    '공유/사도인물도해.html': ['nt-apostles', '신약역사 · 사도·인물 도해'],
    '공유/로마제국박해사.html': ['nt-roman-persecution', '신약역사 · 로마 제국과 박해사'],
    '공유/예루살렘멸망실록.html': ['nt-jerusalem-fall', '신약역사 · 예루살렘 멸망실록'],
    '공유/신약고고학문헌증언.html': ['nt-archaeology', '신약역사 · 신약 고고학·문헌 증언'],
    '공유/신약섭리열방실록.html': ['nt-providence-nations', '신약역사 · 신약 섭리와 열방실록'],
    '공유/원역사.html': ['primeval', '구약역사 · 원역사'],
    '공유/열두아들지파총람.html': ['twelve', '구약역사 · 열두아들 지파총람'],
    '공유/선지서.html': ['prophet-books', '구약역사 · 선지서서고'],
    '공유/선지자도해.html': ['prophet-map', '구약역사 · 선지자도해'],
    '공유/출애굽여정.html': ['exodus', '구약역사 · 출애굽 광야노정기'],
    '공유/가나안정복.html': ['canaan', '구약역사 · 가나안 정복전사'],
    '공유/사사행전.html': ['judges', '구약역사 · 사사 행전'],
    '공유/족장언약실록.html': ['patriarchs', '구약역사 · 족장 언약실록'],
    '공유/통일왕국실록.html': ['united-kingdom', '구약역사 · 통일왕국 실록'],
    '공유/남유다역사.html': ['south-judah', '구약역사 · 남유다 역사'],
    '공유/북이스라엘역사.html': ['north-israel', '구약역사 · 북이스라엘 역사'],
    '공유/남유다왕조실록.html': ['south-judah-dynasty', '구약역사 · 남유다 왕조실록'],
    '공유/북이스라엘왕조실록.html': ['north-israel-dynasty', '구약역사 · 북이스라엘 왕조실록'],
    '공유/포로귀환재건실록.html': ['exile-return', '구약역사 · 포로·귀환 재건실록'],
    '공유/열방기원총람.html': ['table-of-nations', '구약역사 · 열방 기원총람'],
    '공유/섭리와열방실록.html': ['providence-nations', '구약역사 · 섭리와 열방실록'],
    '공유/신구약중간사.html': ['intertestamental', '구약역사 · 신·구약 중간사'],
    '공유/신구약족보도해.html': ['genealogy-diagram', '구약역사 · 신구약 족보도해'],
    'JAEGUN/index.html': ['jae', '재건총회 자료실'],
    'JAEGUN/재건총회헌법1.html': ['jae-law1', '재건총회 헌법 1 (웨민 제외)'],
    'JAEGUN/재건총회헌법2.html': ['jae-law2', '재건총회 헌법 2 (웨민 포함)']
  };
  /* 방문 카운팅 기준 (2026-12-28 사장님 지시)
     · 운영자 제외: 주소 뒤에 ?owner=1 을 붙여 한 번 열면 이 기기·브라우저에
       운영자 표시(localStorage 'mhb_owner')가 저장되어 이후 방문은 세지 않는다.
       ?owner=0 으로 열면 표시가 해제된다. 배지 숫자는 마지막으로 확인한 값을 보인다.
     · 하루 한 번: 같은 브라우저에서 같은 서고는 한국 날짜(KST) 기준 하루에
       한 번만 센다. 새로고침·여러 탭·주기적 재방문도 하루 한 번이다.
     · 기기·브라우저가 다르면 다른 방문으로 센다(로그인 없이는 구분 불가). */
  function kstToday() {
    var d = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
  }
  function ownerFlag() {
    try {
      var q = location.search || '';
      if (/[?&]owner=1(&|$)/.test(q)) localStorage.setItem('mhb_owner', '1');
      else if (/[?&]owner=0(&|$)/.test(q)) localStorage.removeItem('mhb_owner');
      return localStorage.getItem('mhb_owner') === '1';
    } catch (e) { return false; }
  }

  function visitSelf() {
    var p = location.pathname || '';
    try { p = decodeURIComponent(p); } catch (e) {}
    var parts = p.split('/');
    var arr = [];
    for (var i = 0; i < parts.length; i++) { if (parts[i]) arr.push(parts[i]); }
    if (!arr.length) return null;
    var base = arr[arr.length - 1];
    var dir = arr.length > 1 ? arr[arr.length - 2] : '';
    if (/\/$/.test(p) || /\.html?$/i.test(base) === false) { dir = base; base = 'index.html'; }
    return VISIT_MAP[dir + '/' + base] || VISIT_MAP[base] || null;
  }

  var DIAG = { stage: 'idle', err: '', text: '' };   /* 방문 수를 못 받을 때 까닭을 보기 위한 자취 */

  /* ── 서고 방문 수 — 오른쪽 위 배지 ──────────────────────────────────
     「방문 신호」를 보낼 때 웹앱이 그 서고의 누적 횟수를 함께 돌려준다.
     (visit_ → {ok, key, count} · 열쇠 없이도 돌아온다. 열쇠가 필요한 것은 전체 목록 visits 뿐)
     응답을 읽지 않는 no-cors 신호로는 수를 알 수 없으므로, 읽을 수 있는 신호를 쓴다. */
  function countVisit(key, label, tries) {
    if (!READY) return Promise.resolve(null);
    tries = tries || 0;
    var body = JSON.stringify({ action: 'visit', key: key, label: label });
    DIAG.stage = tries ? 'retry' : 'start';
    return fetch(API, {
      method: 'POST', mode: 'cors', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body
    }).then(function (r) {
      DIAG.stage = 'response';
      return r.text();
    }).then(function (t) {
      DIAG.stage = 'text'; DIAG.text = String(t).slice(0, 120);
      var d = null;
      try { d = JSON.parse(t); } catch (e) { DIAG.stage = 'json'; }
      return (d && d.ok) ? (Number(d.count) || 0) : null;
    }).catch(function (e) {
      DIAG.stage = 'catch'; DIAG.err = String(e);
      /* 응답을 못 받으면 한 번만 더 청한다 — 그 사이에도 방문은 이미 적렸을 수 있다 */
      if (tries < 1) {
        return new Promise(function (res) { setTimeout(res, 3000); }).then(function () {
          return countVisit(key, label, tries + 1);
        });
      }
      return null;
    });
  }

  /* 마지막으로 확인한 횟수 — 오늘 이미 셌거나 운영자 기기면 서버에 묻지 않으므로 그 값을 그대로 보인다 */
  function readCache(k) {
    try {
      var s = localStorage.getItem('mhb_c_' + k);
      if (!s) return null;
      var o = JSON.parse(s);
      return (o && o.n != null && !isNaN(Number(o.n))) ? Number(o.n) : null;
    } catch (e) { return null; }
  }
  function writeCache(k, n) {
    try { localStorage.setItem('mhb_c_' + k, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {}
  }

  function paintVisit(n) {
    var el = document.getElementById('mhbVn');
    if (!el) return;
    var box = document.getElementById('mhbVisit');
    if (n == null || isNaN(Number(n))) {
      el.textContent = '···';
      if (box) box.setAttribute('title', '방문 수를 확인하지 못했습니다');
      return;
    }
    el.textContent = pad3(n);
    if (box) box.setAttribute('title', '이 서고를 지금까지 ' + Number(n).toLocaleString() + '번 열었습니다');
  }

  function markVisit() {
    var self = visitSelf();
    if (!self) {
      /* 이 서고가 표에 없으면(예전 주소·임시 주소) 배지를 내린다 */
      var box = document.getElementById('mhbVisit');
      if (box) box.style.display = 'none';
      return;
    }
    var key = self[0], label = self[1];
    var cached = readCache(key);
    if (cached != null) paintVisit(cached);
    if (ownerFlag()) return;   /* 운영자 기기는 세지 않는다 — 배지는 마지막 확인값 표시 */
    var today = kstToday(), last = '';
    try { last = localStorage.getItem('mhb_v_' + key) || ''; } catch (e) {}
    if (last === today && cached != null) return;   /* 오늘 이미 센 서고는 다시 세지 않는다 */
    try { localStorage.setItem('mhb_v_' + key, today); } catch (e) {}
    countVisit(key, label).then(function (n) {
      if (n != null) { paintVisit(n); writeCache(key, n); }
    });
  }

  /* ── 서버 통신 ─────────────────────────────────────────────────────── */
  var jsonpSeq = 0;
  function jsonp(params) {
    return new Promise(function (resolve) {
      if (!READY) { resolve(null); return; }
      var name = 'mhbCb' + (++jsonpSeq) + '_' + Math.floor(Math.random() * 1e6);
      var script = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () { finish(null); }, 12000);
      function finish(data) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
        resolve(data);
      }
      window[name] = function (data) { finish(data); };
      script.onerror = function () { finish(null); };
      var q = [];
      for (var k in params) { if (params.hasOwnProperty(k)) q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k])); }
      script.src = API + '?' + q.join('&') + '&callback=' + name;
      document.head.appendChild(script);
    });
  }

  function send(payload) {
    if (!READY) return Promise.resolve(null);
    var body = JSON.stringify(payload);
    return fetch(API, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: body
    }).then(function (r) { return r.text(); }).then(function (t) {
      try { return JSON.parse(t); } catch (e) { return null; }
    }).catch(function () {
      /* 응답을 못 받아도 기록은 남는다 — 방문객에게 실패로 보이지 않게 한 번 더 보낸다 */
      try {
        var again = fetch(API, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body });
        if (again && again.catch) again.catch(function () {});
      } catch (e) {}
      return null;
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     ① 교리설교 🎰 카운터
     ══════════════════════════════════════════════════════════════════ */
  var counts = {};          /* { "1": 12, "2": 3 … } */
  var countsLoaded = false;
  var pending = {};         /* 아직 못 보낸 +1 (서버 응답 전 낙관 반영) */

  function totalOf(no) { return (Number(counts[no]) || 0) + (Number(pending[no]) || 0); }

  function paintBadges() {
    var nodes = document.querySelectorAll('.mhb-slot');
    for (var i = 0; i < nodes.length; i++) {
      var no = nodes[i].getAttribute('data-no');
      var n = totalOf(no);
      var num = nodes[i].querySelector('.mhb-slot-n');
      if (num) num.textContent = pad3(n);
      nodes[i].setAttribute('title', '이 주제(교리설교 ' + no + '번) 안의 모든 부서 설교를 열거나 보낸 횟수 — 지금까지 ' + n + '회');
    }
  }

  function badgeHTML(no) {
    return '<span class="mhb-slot" data-no="' + esc(no) + '"><span class="mhb-slot-i">🎰</span><span class="mhb-slot-n">' + pad3(totalOf(no)) + '</span></span>';
  }

  function decorateDocGrid() {
    var grid = document.getElementById('docGrid');
    if (!grid) return;
    var cards = grid.querySelectorAll('.doccard');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector('.mhb-slot')) continue;
      var head = card.querySelector('.dc-head');
      var noEl = card.querySelector('.dc-no');
      if (!head || !noEl) continue;
      var no = String(noEl.textContent).trim();
      var box = document.createElement('span');
      box.innerHTML = badgeHTML(no);
      head.appendChild(box.firstChild);
    }
  }

  function loadCounts() {
    jsonp({ action: 'counts' }).then(function (d) {
      if (d && d.ok && d.counts) {
        counts = d.counts;
        countsLoaded = true;
        pending = {};
        paintBadges();
      }
    });
  }

  function bump(no) {
    no = String(no || '').trim();
    if (!no) return;
    pending[no] = (Number(pending[no]) || 0) + 1;
    paintBadges();
    send({ action: 'hit', no: Number(no) }).then(function (d) {
      if (d && d.ok) {
        counts[no] = Number(d.count) || (Number(counts[no]) || 0) + 1;
        pending[no] = Math.max(0, (Number(pending[no]) || 0) - 1);
        paintBadges();
      }
    });
  }

  /* 어느 부서든 — 설교를 열거나, 링크를 복사하거나, 보내기 하면 그 주제 +1 */
  function watchCountHits() {
    document.addEventListener('click', function (ev) {
      var el = ev.target;
      var sm = el.closest ? el.closest('[data-sermon]') : null;
      if (sm) { bump(noOfTopic(sm.getAttribute('data-sermon'))); return; }
      var sl = el.closest ? el.closest('[data-slink]') : null;
      if (sl) { bump(noOfTopic(sl.getAttribute('data-sl-topic'))); }
    }, true);

    /* 단독 설교 링크(?sermon=3&age=adult · ?sermon=trinity)로 곧바로 들어온 경우 */
    try {
      var m = (location.search || '').match(/[?&]sermon=([^&#]*)/);
      if (m) bump(noOfTopic(decodeURIComponent(m[1].replace(/\+/g, ' '))));
    } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════
     ② 방명록 — 글쓰기 · 운영자 열람
     ══════════════════════════════════════════════════════════════════ */
  var NOTICE = '운영자에게 조언, 질문 등 글을 남기면 확인 후 답장을 보내드리며, 답장 발송 시간이 지체될 수 있음을 이해 해 주시기 바랍니다.';

  var CSS = [
    /* 교리설교 🎰 배지 */
    '.mhb-slot{display:inline-flex;align-items:center;gap:6px;margin-left:auto;flex:none;padding:3px 10px 3px 8px;',
    'border-radius:999px;border:1.5px solid #d9b25f;background:linear-gradient(180deg,#fff7e2,#f6e4b6);color:#7a4b16;',
    'font-family:"Malgun Gothic",system-ui,-apple-system,sans-serif;font-size:.82em;font-weight:900;line-height:1.35;',
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 1px 3px rgba(90,60,10,.13);cursor:default;-webkit-user-select:none;user-select:none;white-space:nowrap}',
    '.mhb-slot-i{font-size:1.06em;line-height:1;letter-spacing:0}',
    '.mhb-slot-n{font-variant-numeric:tabular-nums;font-feature-settings:"tnum";letter-spacing:.11em}',
    /* 오른쪽 위 — 방명록 글쓰기 단추 · 그 옆에 이 서고의 방문 수 배지 */
    '#mhbBar{position:fixed;top:8px;right:8px;z-index:2147482000;display:flex;align-items:center;gap:7px;margin:0;padding:0}',
    '#mhbVisit{display:inline-flex;align-items:center;gap:5px;padding:7px 11px 6px;border-radius:999px;',
    'border:1.5px solid #d9b25f;background:linear-gradient(180deg,#fffaf0,#f4e6c2);color:#7a4b16;',
    'font-family:"Malgun Gothic",system-ui,-apple-system,sans-serif;font-size:.86em;font-weight:900;line-height:1.15;',
    'box-shadow:0 2px 8px rgba(60,38,0,.18),inset 0 1px 0 rgba(255,255,255,.85);white-space:nowrap;',
    'cursor:default;-webkit-user-select:none;user-select:none}',
    '#mhbVisit .mhb-v-eye{font-size:1.02em;line-height:1;letter-spacing:0;filter:saturate(.9)}',
    '#mhbVn{font-variant-numeric:tabular-nums;font-feature-settings:"tnum";letter-spacing:.08em}',
    '#mhbBtn{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;',
    'margin:0;padding:9px 17px 8px;cursor:pointer;border:2px solid #f6e2ab;border-radius:13px;',
    'background:linear-gradient(180deg,#8a5a1e,#6d4312);color:#fff;font-family:inherit;line-height:1.15;',
    'box-shadow:0 4px 14px rgba(40,22,0,.38),inset 0 1px 0 rgba(255,255,255,.22);text-align:center;-webkit-tap-highlight-color:transparent}',
    '#mhbBtn:hover{background:linear-gradient(180deg,#9c6622,#7a4b16);border-color:#fff0c4}',
    '#mhbBtn .mhb-b1{font-size:1.16em;font-weight:900;letter-spacing:.04em;display:block;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}',
    '#mhbBtn .mhb-b2{font-size:.68em;font-weight:700;letter-spacing:-.01em;opacity:.93;display:block;color:#ffeec4;white-space:nowrap}',
    '@media (max-width:430px){#mhbBar{gap:5px;top:6px;right:6px}#mhbVisit{padding:5px 8px 4px;font-size:.76em}#mhbVn{letter-spacing:.04em}#mhbBtn{padding:7px 12px 6px;border-radius:11px}#mhbBtn .mhb-b1{font-size:1.02em}#mhbBtn .mhb-b2{font-size:.62em}}',
    /* 겹창 판 */
    '.mhb-veil{position:fixed;inset:0;z-index:2147482400;display:flex;align-items:flex-start;justify-content:center;',
    'padding:max(18px,env(safe-area-inset-top,0px)) 12px 24px;overflow-y:auto;background:rgba(18,12,4,.5);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}',
    '.mhb-card{width:100%;max-width:560px;max-height:calc(100vh - 44px);margin:auto;display:flex;flex-direction:column;',
    'background:#fdfaf3;color:#241c10;border:1.5px solid #d9c48d;border-radius:16px;',
    'box-shadow:0 20px 50px rgba(30,18,0,.35);font-family:inherit;font-size:1rem;line-height:1.6;text-align:left;overflow:hidden}',
    '.mhb-card.small{max-width:430px}',
    '.mhb-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;',
    'background:linear-gradient(180deg,#7a4b16,#63390d);color:#fff}',
    '.mhb-head b{font-size:1.05em;font-weight:900;letter-spacing:.01em;color:#fff}',
    '.mhb-x{border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;border-radius:9px;',
    'padding:3px 10px;font-size:.86em;font-weight:700;cursor:pointer;font-family:inherit}',
    '.mhb-x:hover{background:rgba(255,255,255,.3)}',
    '.mhb-body{padding:15px 16px 18px;overflow-y:auto;min-height:0}',
    '.mhb-row{margin:0 0 11px}',
    '.mhb-row label{display:block;font-size:.82em;font-weight:800;color:#6a4a15;margin:0 0 4px;letter-spacing:.01em}',
    '.mhb-row input,.mhb-row textarea{width:100%;box-sizing:border-box;font-family:inherit;font-size:1em;color:#241c10;',
    'background:#fff;border:1.5px solid #cbb37c;border-radius:9px;padding:9px 11px;outline:none}',
    '.mhb-row input:focus,.mhb-row textarea:focus{border-color:#8a5a1e;box-shadow:0 0 0 3px rgba(138,90,30,.16)}',
    '.mhb-row textarea{min-height:170px;resize:vertical;line-height:1.7}',
    '.mhb-sub{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;flex-wrap:wrap}',
    '.mhb-send{border:1.5px solid #6d4312;border-radius:10px;background:linear-gradient(180deg,#8a5a1e,#6d4312);color:#fff;',
    'font-family:inherit;font-size:1.04em;font-weight:900;padding:11px 26px;cursor:pointer;letter-spacing:.03em;box-shadow:0 3px 10px rgba(70,40,0,.28)}',
    '.mhb-send:hover{background:linear-gradient(180deg,#9c6622,#7a4b16)}',
    '.mhb-send[disabled]{opacity:.6;cursor:default}',
    '.mhb-admin-link{border:0;background:none;color:#8a6a2a;text-decoration:underline;font-family:inherit;font-size:.82em;cursor:pointer;padding:4px 0}',
    '.mhb-note{font-size:.8em;color:#7a6a4e;margin:10px 0 0;line-height:1.6}',
    '.mhb-msg{font-size:.9em;font-weight:700;margin:10px 0 0;min-height:1.2em}',
    '.mhb-msg.ok{color:#1d6b3f}.mhb-msg.err{color:#a02222}',
    /* 안내 겹창 */
    '.mhb-notice-body{padding:18px 18px 15px;font-size:.98em;line-height:1.75;color:#2b2110;word-break:keep-all}',
    '.mhb-notice-body b{color:#7a4b16}',
    '.mhb-notice-foot{padding:0 18px 16px;text-align:right}',
    '.mhb-ok{border:1.5px solid #6d4312;border-radius:9px;background:#8a5a1e;color:#fff;font-family:inherit;font-size:.95em;',
    'font-weight:800;padding:8px 22px;cursor:pointer}',
    /* 운영자 열람 */
    '.mhb-list{margin:12px 0 0;border-top:1px solid #e0d0a8}',
    '.mhb-item{border-bottom:1px solid #ebe0c4;padding:11px 2px 12px}',
    '.mhb-item h4{margin:0 0 3px;font-size:1em;font-weight:900;color:#2b2110;line-height:1.45;word-break:break-word}',
    '.mhb-meta{font-size:.76em;color:#7a6a4e;margin:0 0 6px;line-height:1.5;word-break:break-all}',
    '.mhb-content{font-size:.92em;color:#332a1b;white-space:pre-wrap;word-break:break-word;line-height:1.68}',
    '.mhb-empty{color:#7a6a4e;font-size:.9em;padding:14px 0;text-align:center}',
    '.mhb-tools{display:flex;gap:8px;align-items:center;margin:10px 0 0;flex-wrap:wrap}',
    '.mhb-tools input{flex:1 1 120px;min-width:110px;font-family:inherit;font-size:1em;padding:8px 10px;border:1.5px solid #cbb37c;border-radius:9px;background:#fff;color:#241c10}',
    /* 운영자 열람 — 서고별 방문 통계 */
    '.mhb-vsec{margin-top:20px;padding-top:14px;border-top:2px solid #e0d0a8}',
    '.mhb-vsec h3{margin:0;font-size:.98em;font-weight:900;color:#7a4b16;display:flex;align-items:center;gap:6px}',
    '.mhb-vsum{margin:3px 0 4px;font-size:.8em;color:#7a6a4e;line-height:1.55}',
    '.mhb-vlist{margin:6px 0 0;display:flex;flex-direction:column}',
    '.mhb-vrow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;',
    'padding:8px 2px 9px;border-bottom:1px solid #ebe0c4}',
    '.mhb-vname{font-size:.9em;font-weight:800;color:#2b2110;line-height:1.4;word-break:keep-all}',
    '.mhb-vnum{font-size:1.04em;font-weight:900;color:#8a5a1e;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}',
    '.mhb-vlast{grid-column:1/-1;font-size:.74em;color:#8a7a5c;line-height:1.5}',
    '.mhb-vbar{grid-column:1/-1;height:5px;border-radius:3px;background:#efe3c8;overflow:hidden;margin-top:3px}',
    '.mhb-vbar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#c8963e,#e0b45e)}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('mhbCSS')) return;
    var st = document.createElement('style');
    st.id = 'mhbCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function openLayer(html, cls) {
    var veil = document.createElement('div');
    veil.className = 'mhb-veil';
    veil.innerHTML = '<div class="mhb-card ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(veil);
    veil.addEventListener('click', function (e) { e.stopPropagation(); });
    veil.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    return veil;
  }
  function closeLayer(veil) { if (veil && veil.parentNode) veil.parentNode.removeChild(veil); }

  /* ── 안내 겹창 (글쓰기 창 위에) ───────────────────────────────────── */
  function openNotice(parentVeil) {
    var veil = openLayer(
      '<div class="mhb-head"><b>✉️ 글을 남기시기 전에</b><button type="button" class="mhb-x" data-mhb="notice-close">닫기 ✕</button></div>' +
      '<div class="mhb-notice-body">' + esc(NOTICE) + '</div>' +
      '<div class="mhb-notice-foot"><button type="button" class="mhb-ok" data-mhb="notice-close">확인</button></div>',
      'small');
    veil.style.background = 'rgba(18,12,4,.34)';
    veil.style.alignItems = 'center';
    var z = 2147483000;
    veil.style.zIndex = z;
    if (parentVeil) parentVeil.style.zIndex = z - 10;
    veil.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-mhb') === 'notice-close') {
        closeLayer(veil);
        if (parentVeil) parentVeil.style.zIndex = '';
        var ta = parentVeil && parentVeil.querySelector('textarea');
        if (ta) ta.focus();
      }
    });
    return veil;
  }

  /* ── 글쓰기 창 ─────────────────────────────────────────────────────── */
  function openWrite() {
    if (!READY) {
      var w = openLayer(
        '<div class="mhb-head"><b>✉️ 운영자에게 글쓰기</b><button type="button" class="mhb-x" data-mhb="close">닫기 ✕</button></div>' +
        '<div class="mhb-body"><p class="mhb-msg err">방명록 저장소 연결을 마무리하는 중입니다. 잠시 뒤 다시 열어 주십시오.</p></div>', 'small');
      w.addEventListener('click', function (e) {
        if (e.target.getAttribute && e.target.getAttribute('data-mhb') === 'close') closeLayer(w);
      });
      return;
    }

    var veil = openLayer(
      '<div class="mhb-head"><b>✉️ 운영자에게 글쓰기</b><button type="button" class="mhb-x" data-mhb="close">닫기 ✕</button></div>' +
      '<div class="mhb-body">' +
      '  <div class="mhb-row"><label for="mhbT">제목</label><input id="mhbT" type="text" maxlength="120" autocomplete="off" placeholder="예) 창세기 강해 관련 질문"></div>' +
      '  <div class="mhb-row"><label for="mhbN">이름</label><input id="mhbN" type="text" maxlength="60" autocomplete="name" placeholder="성명"></div>' +
      '  <div class="mhb-row"><label for="mhbE">이메일</label><input id="mhbE" type="email" maxlength="120" autocomplete="email" inputmode="email" placeholder="답장 받으실 주소"></div>' +
      '  <div class="mhb-row"><label for="mhbB">글쓰기 내용</label><textarea id="mhbB" maxlength="4000" placeholder="조언·질문·나누실 말씀을 적어 주십시오."></textarea></div>' +
      '  <input type="text" name="mhbTrap" id="mhbTrap" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0" aria-hidden="true">' +
      '  <div class="mhb-sub"><button type="button" class="mhb-send" data-mhb="send">보내기</button>' +
      '    <button type="button" class="mhb-admin-link" data-mhb="admin">운영자 열람</button></div>' +
      '  <p class="mhb-msg" id="mhbMsg"></p>' +
      '  <p class="mhb-note">적어 주신 글은 <b>운영자만 확인</b>합니다. 다른 방문객에게는 보이지 않습니다.</p>' +
      '</div>');

    veil.addEventListener('click', function (e) {
      var t = e.target;
      var act = t && t.getAttribute ? t.getAttribute('data-mhb') : '';
      if (act === 'close') { closeLayer(veil); return; }
      if (act === 'admin') { openAdmin(veil); return; }
      if (act === 'send') { submitWrite(veil); return; }
    });

    openNotice(veil);
  }

  function submitWrite(veil) {
    var t = $('#mhbT', veil), n = $('#mhbN', veil), m = $('#mhbE', veil), b = $('#mhbB', veil), trap = $('#mhbTrap', veil);
    var msg = $('#mhbMsg', veil), btn = veil.querySelector('[data-mhb="send"]');
    var body = (b.value || '').trim();
    if (!body) {
      msg.className = 'mhb-msg err';
      msg.textContent = '글쓰기 내용을 적어 주십시오.';
      b.focus();
      return;
    }
    msg.className = 'mhb-msg';
    msg.textContent = '보내는 중…';
    btn.disabled = true;
    send({
      action: 'write',
      title: (t.value || '').trim(),
      name: (n.value || '').trim(),
      email: (m.value || '').trim(),
      body: body,
      trap: trap && trap.value ? trap.value : ''
    }).then(function (d) {
      btn.disabled = false;
      if (d && d.ok) {
        msg.className = 'mhb-msg ok';
        msg.textContent = '✓ 잘 접수되었습니다' + (d.at ? ' (' + d.at + ')' : '') + '. 확인 후 답장을 보내드리겠습니다.';
        t.value = ''; n.value = ''; m.value = ''; b.value = '';
        setTimeout(function () { if (veil.parentNode) closeLayer(veil); }, 2600);
      } else if (d && d.error) {
        msg.className = 'mhb-msg err';
        msg.textContent = '보내지 못했습니다 — ' + d.error;
      } else {
        msg.className = 'mhb-msg err';
        msg.textContent = '보내지 못했습니다. 잠시 뒤 다시 시도해 주십시오.';
      }
    });
  }

  /* ── 운영자 열람 ───────────────────────────────────────────────────── */
  function openAdmin(fromVeil) {
    var veil = openLayer(
      '<div class="mhb-head"><b>🔑 운영자 열람</b><button type="button" class="mhb-x" data-mhb="close">닫기 ✕</button></div>' +
      '<div class="mhb-body" id="mhbAdminBody">' +
      '  <div class="mhb-row"><label for="mhbKey">운영자 열쇠 (숫자 6자리)</label>' +
      '    <input id="mhbKey" type="password" inputmode="numeric" maxlength="20" autocomplete="off" placeholder="열쇠를 넣어 주십시오"></div>' +
      '  <div class="mhb-tools"><button type="button" class="mhb-send" data-mhb="open">열기</button></div>' +
      '  <p class="mhb-msg" id="mhbAdminMsg"></p>' +
      '</div>');
    veil.addEventListener('click', function (e) {
      var act = e.target && e.target.getAttribute ? e.target.getAttribute('data-mhb') : '';
      if (act === 'close') { closeLayer(veil); return; }
      if (act === 'open') { loadAdmin(veil); return; }
    });
    var key = $('#mhbKey', veil);
    if (key) {
      key.addEventListener('keydown', function (e) { if (e.key === 'Enter') loadAdmin(veil); });
      setTimeout(function () { key.focus(); }, 60);
    }
  }

  function loadAdmin(veil) {
    var key = $('#mhbKey', veil), msg = $('#mhbAdminMsg', veil), body = $('#mhbAdminBody', veil);
    var k = (key.value || '').trim();
    if (!k) { msg.className = 'mhb-msg err'; msg.textContent = '열쇠를 넣어 주십시오.'; return; }
    msg.className = 'mhb-msg';
    msg.textContent = '여는 중…';
    send({ action: 'list', key: k }).then(function (d) {
      if (!d || !d.ok) {
        msg.className = 'mhb-msg err';
        msg.textContent = (d && d.error) ? d.error : '열지 못했습니다. 열쇠와 연결을 확인해 주십시오.';
        return;
      }
      var rows = d.rows || [];
      var h = ['<p style="margin:0 0 2px;font-size:.86em;font-weight:900;color:#6a4a15">모두 ' + rows.length + '편 — 최신 글이 위</p>'];
      if (!rows.length) {
        h.push('<p class="mhb-empty">아직 남겨진 글이 없습니다.</p>');
      } else {
        h.push('<div class="mhb-list">');
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          h.push('<div class="mhb-item">' +
            '<h4>' + (r.title ? esc(r.title) : '(제목 없음)') + '</h4>' +
            '<p class="mhb-meta">' + esc(fmtAt(r.at)) + ' · ' + (r.name ? esc(r.name) : '이름 없음') +
            (r.email ? ' · ' + esc(r.email) : '') + '</p>' +
            '<div class="mhb-content">' + esc(r.body) + '</div></div>');
        }
        h.push('</div>');
      }
      h.push('<div class="mhb-vsec" id="mhbVisitBox">' +
        '<h3>📊 서고별 방문 통계</h3>' +
        '<p class="mhb-vsum">불러오는 중…</p></div>');
      body.innerHTML = h.join('');
      loadVisitStats(veil, k);
    });
  }

  /* ── 서고별 방문 통계 (운영자 열람 안) ───────────────────────────── */
  function loadVisitStats(veil, key) {
    var box = $('#mhbVisitBox', veil);
    if (!box) return;
    send({ action: 'visits', key: key }).then(function (d) {
      var head = '<h3>📊 서고별 방문 통계</h3>';
      if (!d || !d.ok) {
        box.innerHTML = head + '<p class="mhb-vsum">' +
          (d && d.error ? esc(d.error) : '통계를 불러오지 못했습니다. 잠시 뒤 다시 열어 주십시오.') + '</p>';
        return;
      }
      var rows = d.rows || [];
      var total = 0, top = 1, seen = 0;
      for (var i = 0; i < rows.length; i++) {
        total += Number(rows[i].count) || 0;
        if ((Number(rows[i].count) || 0) > top) top = Number(rows[i].count) || 0;
        if ((Number(rows[i].count) || 0) > 0) seen++;
      }
      var h = [head, '<p class="mhb-vsum">모두 <b>' + total.toLocaleString() + '회</b> · 방문이 기록된 서고 <b>' + seen + '곳</b>' +
        (rows.length > seen ? ' (아직 0회인 서고 포함 ' + rows.length + '곳)' : '') + ' — 많은 순서</p>', '<div class="mhb-vlist">'];
      if (!rows.length) {
        h.push('<p class="mhb-empty">아직 기록된 방문이 없습니다.</p>');
      } else {
        for (var j = 0; j < rows.length; j++) {
          var x = rows[j], n = Number(x.count) || 0;
          var pct = top > 0 ? Math.max(n > 0 ? 3 : 0, Math.round(n * 100 / top)) : 0;
          h.push('<div class="mhb-vrow">' +
            '<span class="mhb-vname">' + esc(x.label || x.key) + '</span>' +
            '<b class="mhb-vnum">' + n.toLocaleString() + '</b>' +
            (x.last ? '<span class="mhb-vlast">최근 ' + esc(fmtAt(x.last)) + '</span>' : '') +
            '<span class="mhb-vbar"><i style="width:' + pct + '%"></i></span></div>');
        }
      }
      h.push('</div>');
      box.innerHTML = h.join('');
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     시작
     ══════════════════════════════════════════════════════════════════ */
  /* 오른쪽 위 단추가 페이지 자쳬 단추를 가리면(개인서고의 🔒 같은) 아래로 비켜 놓는다 */
  function coversControl(btn) {
    var r = btn.getBoundingClientRect();
    var els = document.querySelectorAll('button,a,[role="button"],input,select');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (btn.contains(el) || (el.closest && el.closest('.mhb-veil'))) continue;
      var b = el.getBoundingClientRect();
      if (b.width < 6 || b.height < 6) continue;
      if (b.right < 0 || b.top < 0 || b.left > window.innerWidth) continue;
      var cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      if (cx > r.x - 2 && cx < r.right + 2 && cy > r.y - 2 && cy < r.bottom + 2) return true;
    }
    return false;
  }
  var nudgeBusy = false;
  function avoidOverlap() {
    var bar = document.getElementById('mhbBar');
    if (!bar || nudgeBusy) return;
    nudgeBusy = true;
    var tops = [8, 66, 124, 182];
    var i = 0;
    for (; i < tops.length; i++) {
      bar.style.top = (window.innerWidth <= 430 ? Math.max(6, tops[i] - 2) : tops[i]) + 'px';
      if (!coversControl(bar)) break;
    }
    if (i >= tops.length) bar.style.top = (window.innerWidth <= 430 ? 6 : 8) + 'px';
    nudgeBusy = false;
  }

  function boot() {
    injectCSS();

    /* 도구 화면(문서뷰어 등) — 방문만 세고 배지·글쓰기 단추는 세우지 않는다 */
    if (visitOnly()) { markVisit(); return; }

    var bar = document.createElement('div');
    bar.id = 'mhbBar';
    bar.innerHTML =
      '<span id="mhbVisit" title="이 서고를 지금까지 연 횟수">' +
        '<span class="mhb-v-eye" aria-hidden="true">👁️</span><span id="mhbVn">···</span>' +
      '</span>';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'mhbBtn';
    btn.setAttribute('aria-label', '운영자에게 글쓰기');
    btn.innerHTML = '<span class="mhb-b1">✍️ 글쓰기</span><span class="mhb-b2">운영자만 확인합니다</span>';
    btn.addEventListener('click', function (e) { e.stopPropagation(); openWrite(); });
    bar.appendChild(btn);
    document.body.appendChild(bar);
    markVisit();
    setTimeout(avoidOverlap, 700);
    setTimeout(avoidOverlap, 2200);
    window.addEventListener('resize', function () { setTimeout(avoidOverlap, 300); });

    /* 교리설교 화면이면 🎰 배지 */
    if (document.getElementById('docGrid')) {
      decorateDocGrid();
      var grid = document.getElementById('docGrid');
      if (window.MutationObserver) {
        var mo = new MutationObserver(function () { decorateDocGrid(); });
        mo.observe(grid, { childList: true });
      }
      watchCountHits();
      loadCounts();
      setInterval(function () { if (!countsLoaded) loadCounts(); }, 20000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MokhoeBoard = { bump: bump, reload: loadCounts, openWrite: openWrite, diag: function () { return DIAG; } };
})();
