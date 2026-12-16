/* Portfolio additions use the release-v3 React and GSAP instances. */
window.PortfolioWebGLAvailable = (() => {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
})();
document.documentElement.classList.toggle('p-effects-unavailable', !window.PortfolioWebGLAvailable);
window.installPortfolio = function (React, jsx, gsap, ScrollTrigger, useReady) {
  const h = React.createElement;
  class SceneBoundary extends React.Component {
    constructor(props){super(props);this.state={failed:false}}
    static getDerivedStateFromError(){return {failed:true}}
    render(){return this.state.failed?this.props.fallback:this.props.children}
  }
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches || !window.PortfolioWebGLAvailable;
  const image = (name, alt, cls='') => {const [width,height]=window.PortfolioData.sizes[name]||[1200,800];return `<img class="${cls}" src="./assets/images/portfolio/${name}" alt="${alt}" width="${width}" height="${height}" loading="eager">`};
  function CombinedIntro(){
    const ref=React.useRef(null);
    React.useLayoutEffect(()=>window.mountIntro(ref.current,ScrollTrigger),[]);
    return h('div',{className:'combined-intro',ref,dangerouslySetInnerHTML:{__html:window.introMarkup}});
  }
  const motion=kind=>'<div class="passage '+kind+'" data-phase="'+kind+'"></div>';
  const surface=()=> '';
  const row = (n,title,text,visual='') => `<div class="p-case-row"><div class="p-case-label">${n}</div><div class="p-case-copy"><h3>${title}</h3><p>${text}</p></div>${visual?`<div class="p-case-visual">${visual}</div>`:''}</div>`;
  const selected = `<div class="portal-pin"><iframe title="이음과 더숲 대표작 공간" tabindex="-1" data-src="./assets/portal.html"></iframe></div><h2 class="fallback-title tr__container" style="line-height:1.05;font-size:clamp(38px,12vw,140px);padding-top:max(98px,10vh)">Selected Works<small style="display:block;font:500 clamp(14px,1.4vw,22px)/1.7 Pretendard,sans-serif;letter-spacing:normal;margin-top:1em">이음 · 개인 기획, 신규 음악 협업 서비스<br>더숲 · 4인 팀, 데스크톱 → 428px 모바일 웹앱</small></h2>${motion('entry')}
  <article id="ieum" class="p-project p-ieum">${surface('ieum-start','이음')}
  <div class="p-case-editorial p-ieum-editorial">
    <section class="p-case-opening tr__container">
      <div><span class="p-kicker">이음 · 개인 기획 · 신규 서비스 <span class="ieum-ai-tag">AI 활용</span></span><h3>부를 수 있는 Part를 찾고,<br>하나의 곡을 함께 완성하기.</h3></div>
      <div><p>처음부터 직접 기획한 음악 협업 서비스입니다. 모집자가 곡에 필요한 파트를 열면 참여자는 녹음 전에 내 음역과 파트의 음역을 비교합니다. 각자 맡은 파트를 녹음해 한 곡을 완성하도록 기획했습니다.</p><p class="p-case-role">기획부터 UI 설계, 이미지 제작, 코드 구현과 테스트까지 AI를 활용했습니다.</p><a class="p-live-link" href="${window.PortfolioData.ieumSource}" target="_blank" rel="noopener noreferrer">이음 본사이트 ↗</a></div>
    </section>
    <section class="p-screen-spread tr__container">
      <div class="p-screen-copy"><span class="p-kicker">등록 전과 후의 홈</span><h3>먼저 둘러보고,<br>내 목소리로 좁혀가기.</h3><p>첫 방문 홈에서 함께 노래를 완성하는 방법을 안내합니다. 보이스 프로필을 등록하지 않아도 곡을 고르고, 프로젝트의 현재 Mix와 참여할 Part를 살펴볼 수 있습니다.</p><p>등록 후 홈에서는 내 목소리와 어울리는 프로젝트와 음역에 맞는 추천곡을 보여줍니다. 추천 프로젝트에 모집 중인 역할을 함께 표시해, 내가 참여할 자리를 확인하고 상세로 넘어가도록 구성했습니다.</p></div>
      <div class="p-screen-pair"><figure>${image('ieum-live-home-430.png','첫 방문 홈. 보이스 프로필 안내와 함께 부를 곡 탐색')}<figcaption>첫 방문 · 참여 방식을 이해하고 곡 탐색</figcaption></figure><figure>${image('ieum-live-profile-home-430.png','프로필 등록 후 추천 영역. 내 목소리와 어울리는 프로젝트, 추천 역할 테너와 내 음역에 맞는 추천곡')}<figcaption>등록 후 · 추천 프로젝트와 곡 영역</figcaption></figure></div>
    </section>
    <section class="p-part-spread tr__container">
      <figure>${image('ieum-live-profile-part-430.png','등록 후 Tenor 요구 음역과 내 음역 비교, 목소리가 더해지는 공명 예시. 표시된 비율은 시연 프로필의 예시 수치')}<figcaption>등록 후 Part 판단 · 시연 프로필 예시</figcaption></figure>
      <div class="p-screen-copy"><span class="p-kicker">Part와 목소리 프로필</span><h3>이 파트를<br>부를 수 있을까.</h3><p>Part의 요구 음역과 내 음역을 같은 영역에서 확인하도록 구성했습니다. 첫 방문에는 등록이 필요하다는 상태를 표시하고, 등록을 마친 뒤 이 프로젝트로 돌아온다는 점을 안내합니다.</p><p>등록된 상태에서는 Part와 내 음역을 나란히 비교하고, 내 목소리가 기존 참여자들과 어떻게 연결되는지 공명 그래픽으로 보여줍니다. 참여할 역할을 확인한 뒤 같은 프로젝트의 녹음 준비로 이어갑니다.</p><div class="p-case-note">화면의 음역 적합·예상 조화 비율은 시연 프로필에 넣은 예시입니다. 검증된 추천 정확도나 실제 협업 성과가 아닙니다. 요구 음역을 벗어나도 참여할 수 있다는 안내를 함께 제공합니다.</div></div>
    </section>
    <section class="p-screen-spread p-resonance-spread tr__container">
      <div class="p-screen-copy"><span class="p-kicker">참여 중 · 녹음 준비</span><h3>함께 듣고,<br>내 목소리를 더하기.</h3><p>참여 중인 프로젝트에서는 제출된 Track과 내 Part의 녹음 대기 상태를 구분합니다. 현재 Mix에 포함할 Track을 고르는 조작을 참여자 카드에 두어, 함께 듣는 대상을 바로 확인할 수 있게 했습니다.</p><p>내 Part 녹음으로 이동하면 멜로디 미리듣기와 가이드 보컬 볼륨을 먼저 조절할 수 있습니다. 같은 참여자 그래픽과 공명 레코드를 이어 사용해 듣기에서 녹음 준비로 넘어갑니다.</p></div>
      <div class="p-screen-pair"><figure>${image('ieum-live-workspace-430.png','참여 중 프로젝트. 제출된 세 Track과 녹음 대기 중인 내 Tenor Part, 공명 레코드와 현재 Mix')}<figcaption>참여 중 · 제출 상태와 현재 Mix의 Track 선택</figcaption></figure><figure>${image('ieum-live-record-ready-430.png','Tenor 녹음 준비. 참여자 가이드, 가사, 가이드 볼륨과 멜로디 미리듣기')}<figcaption>녹음 준비 · 미리듣기와 가이드 볼륨 조절</figcaption></figure></div>
    </section>
    <section class="p-case-closing p-ieum-contribution tr__container"><div><span class="p-kicker">개인 프로젝트 · 설계와 구현</span><h3>참여할 조건과<br>함께 만드는 즐거움을.</h3></div><div><p>추천과 참여 흐름, 녹음 화면, 공명 시각화를 기획하고 AI와 함께 구현하고 있습니다. 홈을 보이스 프로필 등록 전과 후로 나누고, Part를 고르는 자리에서 요구 음역과 내 음역을 비교하도록 설계했습니다.</p><p>곡을 고를 때는 참여 조건을 이해하기 쉽게, 목소리를 더할 때는 함께 만드는 과정을 즐길 수 있게 하는 것이 두 가지 기준입니다. 홈에서 Part를 확인하고 작업실과 녹음 준비로 이어지는 화면에 이 기준을 적용했습니다.</p><p class="p-case-role">현재 결과 · 홈·작업실·녹음 준비 화면과 공명 시연을 구현했습니다. 추천을 보고 참여하는 흐름과 음악 재생 중 목소리의 구분은 계속 다듬고 있습니다. 사용자 테스트로 효과를 검증한 단계는 아닙니다.</p></div></section>
    <section class="p-part-spread p-ieum-flow tr__container">
      <div class="p-flow-intro"><span class="p-kicker">공명 · 진행 중인 구현</span><h3>함께 만든 소리를<br>하나의 레코드로.</h3><p>참여자의 선과 입자를 하나의 레코드에 모아 함께 만드는 과정을 표현했습니다. 영상에서는 현재 Mix를 재생한 뒤 Alto를 제외합니다. 듣기에 포함되는 Track 수가 3개에서 2개로 바뀌고 재생은 처음으로 돌아갑니다.</p></div>
      <figure><video controls playsinline preload="metadata" poster="./assets/images/portfolio/ieum-live-workspace-430.png" width="430" height="932" aria-label="이음 현재 Mix 재생과 Track 선택 실제 배포본 영상" aria-describedby="ieum-flow-caption" src="./assets/images/portfolio/ieum-resonance.mp4">영상을 재생할 수 없습니다. 옆의 설명과 이음 배포본에서 흐름을 확인할 수 있습니다.</video><div class="p-video-fallback" hidden>${image('ieum-live-workspace-430.png','이음 참여 중 화면. 제출된 Track과 현재 Mix 재생')}<div class="p-video-error" role="status"><p>영상을 불러오지 못했습니다. 실제 화면과 본문으로 흐름을 확인할 수 있습니다.</p><button type="button" data-video-retry>영상 다시 불러오기</button></div></div><figcaption id="ieum-flow-caption">실제 배포본 · 현재 Mix 재생 → Alto 제외 · 무음 화면 녹화</figcaption></figure>
      <div class="p-flow-notes"><p>현재 공명 그래픽은 제출된 세 Track의 구성을 유지합니다. 듣기 선택 수와 그래픽의 구성은 별개이며, 영상은 소리의 차이가 아닌 화면 동작을 보여줍니다.</p><div class="p-case-note">현재 시연은 동일한 제공 보컬을 재사용한 예시 Track과 직접 녹음한 마지막 Track을 브라우저에서 합치는 방식입니다. 실제 사용자들의 협업 결과나 서버 AI 처리 성과가 아닙니다.</div><p class="p-case-role">다음 확인 · 듣기 선택과 시각 표현의 관계, 재생 중 목소리의 구분</p><a class="p-live-link" href="${window.PortfolioData.ieumSource}" target="_blank" rel="noopener noreferrer">이음에서 직접 들어보기 ↗</a></div>
    </section>
  </div>

  ${surface('ieum-end','Resonance',true)}</article>
  ${motion('exchange')}<article id="deosup" class="p-project p-deosup">${surface('forest-start','더숲')}
  <div class="p-case-editorial p-deosup-editorial">
    <section class="p-case-opening tr__container"><div><span class="p-kicker">더숲 · 4인 팀 · 웹사이트 리뉴얼</span><h3>이용 조건을 읽은 자리에서<br>예약까지 이어지도록.</h3></div><div><p>자주 찾던 복합문화공간 더숲의 웹사이트 리뉴얼을 팀에 제안했습니다. 기존 데스크톱 사이트를 428px 모바일 웹앱으로 전환하며, 공간을 찾는 분류와 예약으로 이어지는 흐름을 다시 설계했습니다.</p><p class="p-case-role">2025.06.11—06.23 · 더숲안내 담당 · 메인페이지 공동 작업<br>정보구조 · 비주얼 가이드라인 · 코딩 표준안 참여<br>기여도(본인 산정) · 기획 35% · 디자인 25%</p><a class="p-live-link" href="https://junes-lie.github.io/deosup/index.html" target="_blank" rel="noopener noreferrer">더숲 본사이트 ↗</a></div></section>
    <section class="p-compare-section tr__container"><header class="p-compare-heading"><span class="p-kicker">같은 과업 · 조건 확인에서 예약 진입까지</span><h3>정보와 행동을<br>한 페이지에 모았습니다.</h3><p>기존에는 세미나룸이 ‘카페생활’에 속하고 예약은 별도 퀵메뉴에 있었습니다. 공간을 빌리려는 목적에 맞춰 ‘더숲안내’로 옮기고, 이용 조건 바로 아래에 예약 버튼을 배치했습니다.</p></header>
    <div class="p-route-comparison" role="group" aria-label="세미나룸 관련 정보구조 전후 비교">
      <div class="p-route-before"><h4>이전 · 나뉘어 있던 두 경로</h4><div class="p-route-branches"><div><span class="p-route-parent">카페생활</span><ol><li>세미나룸<span>이용 조건 확인</span></li></ol></div><div><span class="p-route-parent">퀵메뉴</span><ol><li>세미나룸 예약<span>별도 위치에서 예약 진입</span></li></ol></div></div><p>설명은 카페 분류 안에, 예약은 상단 퀵메뉴에 있었습니다.</p></div>
      <div class="p-route-after"><h4>개선 · 공간 안내에서 예약까지</h4><span class="p-route-parent">더숲안내</span><ol><li>세미나룸<span>이용 시간 · 가격 · 인원 확인</span><ol><li>예약하기<span>같은 페이지에서 예약 진입</span></li></ol></li></ol><p>공간 이용 정보를 더숲안내로 모으고, 조건 아래에 예약 행동을 연결했습니다.</p></div>
    </div>
    <p class="p-route-scope">세미나룸 관련 분류와 예약 진입만 발췌한 구조입니다.</p>
    <div class="p-deosup-comparison"><figure><div class="p-compare-label"><span>이전</span><strong>데스크톱 사이트</strong></div><div class="p-compare-screen p-before-screen">${image('deosup-before-seminar.png','기존 세미나룸. 카페생활 아래의 정보와 상단 퀵메뉴 예약 버튼')}</div><figcaption><strong>카페생활 → 세미나룸 → 별도 퀵메뉴</strong><p>이용 조건을 읽은 뒤 예약 경로를 다시 찾아야 했습니다.</p></figcaption></figure><figure><div class="p-compare-label"><span>개선</span><strong>428px 모바일 웹앱</strong></div><div class="p-compare-screen p-after-screen">${image('deosup-live-seminar-428.png','개선된 더숲안내의 세미나룸. 시간 가격 수용 인원 아래 예약하기 버튼')}</div><figcaption><strong>더숲안내 → 세미나룸 → 바로 예약</strong><p>조건과 예약 진입을 같은 페이지 안에서 이어 읽을 수 있습니다.</p></figcaption></figure></div>
    <p class="p-comparison-scope">데스크톱 사이트에서 모바일 웹앱으로 전환한 작업입니다. 화면 형식이 다른 두 구현에서 동일한 예약 과정을 비교합니다.</p></section>

    <section class="p-screen-spread p-deosup-contribution tr__container">
      <div class="p-screen-copy"><span class="p-kicker">내가 맡은 더숲안내</span><h3>공간을 고른 다음,<br>방문 정보를 읽도록.</h3><p>더숲안내의 공간 목록과 공간별 상세를 구성했습니다. 목록에서는 공간의 사진과 이름을 먼저 보여주고, 선택한 공간의 상세에서 위치와 운영시간을 확인하도록 연결했습니다.</p><p>공간별 상세는 사진 영역 다음에 주소·지하철 출구·운영시간을 모았습니다. 위치 정보가 시작되는 곳에는 구분선을 두어 공간 소개와 방문 안내가 나뉘어 읽히도록 했습니다.</p><p class="p-case-role">담당 범위 · 더숲안내<br>메인페이지는 팀 공동 작업</p></div>
      <div class="p-screen-pair"><figure>${image('deosup-live-spaces-428.png','더숲안내 공간 목록. 컬처플렉스, 초소책방, 소전미술관의 사진과 상세 진입')}<figcaption>공간 목록 · 사진과 이름으로 고르기</figcaption></figure><figure>${image('deosup-live-space-detail-428.png','컬처플렉스 상세. 공간 사진 다음에 주소, 지하철 출구와 운영시간, 위치 정보')}<figcaption>공간 상세 · 방문 정보 확인</figcaption></figure></div>
    </section>
    <section class="p-case-closing tr__container"><div><span class="p-kicker">팀의 결과와 개인 기여</span><h3>페이지를 잇는 기준도<br>함께 설계해야 했습니다.</h3></div><div><p>팀은 겹쳐 있던 메뉴를 주요 내비게이션과 모바일 하단 탭으로 정리했습니다. 저는 더숲안내를 담당하고 메인페이지는 팀 전체가 함께 작업했습니다. 주제 제안과 정보구조 재설계, 비주얼 가이드라인·코딩 표준안에도 참여했습니다.</p><p>화면을 합치는 과정에서는 공통 컴포넌트 합의가 늦어 페이지별 차이가 남았습니다. 구분선과 배경색의 용도, 어두운 배경에서의 색 대비까지 초기에 함께 정할 필요를 배웠습니다.</p><p class="p-case-role">결과의 범위 · 구현에서 예약 경로가 이어지는 것을 확인했습니다. 사용자 테스트로 예약 시간이나 전환율 개선을 측정한 결과는 아닙니다.</p></div></section>
    <section class="p-part-spread p-deosup-flow tr__container">
      <figure><video controls playsinline preload="metadata" poster="./assets/images/portfolio/deosup-live-seminar-428.png" width="428" height="932" aria-label="더숲안내에서 세미나룸으로 이동하는 실제 배포본 영상" aria-describedby="deosup-flow-caption" src="./assets/images/portfolio/deosup-navigation.mp4">영상을 재생할 수 없습니다. 아래 설명과 세미나룸 구현 링크에서 흐름을 확인할 수 있습니다.</video><div class="p-video-fallback" hidden>${image('deosup-live-seminar-428.png','더숲 세미나룸 화면. 이용 조건 아래 예약 버튼')}<div class="p-video-error" role="status"><p>영상을 불러오지 못했습니다. 실제 화면과 본문으로 흐름을 확인할 수 있습니다.</p><button type="button" data-video-retry>영상 다시 불러오기</button></div></div><figcaption id="deosup-flow-caption">실제 배포본 · 428px 화면 녹화 · 소리 없음</figcaption></figure>
      <div class="p-screen-copy"><span class="p-kicker">실제 이동</span><h3>안내에서 조건 확인,<br>예약 버튼까지.</h3><p>더숲안내에서 세미나룸을 선택하면 이용 시간과 가격, 수용 인원 아래에 예약 버튼이 나타납니다. 안내 페이지를 읽는 흐름 안에서 다음 행동을 찾을 수 있도록 했습니다.</p><p>영상은 메뉴 선택부터 예약 버튼 확인까지 보여줍니다. 예약 버튼은 네이버 예약으로 연결되며, 예약 신청이나 완료 과정은 포함하지 않습니다.</p><a class="p-live-link" href="https://junes-lie.github.io/deosup/info-seminar.html" target="_blank" rel="noopener noreferrer">직접 이동해 보기 ↗</a></div>
    </section>
  </div>
  ${surface('forest-end','Visit & Booking',true)}</article>${motion('exit')}`;
  const works=[['palace.webp','환상적인 분위기의 궁','GRAPHIC DESIGN','이미지 합성'],['business.webp','3비즈니스','GRAPHIC DESIGN','홍보 포스터'],['exhibition.webp','미술전시 카드뉴스','GRAPHIC DESIGN','카드뉴스 구성·디자인'],['serum.webp','아이소이 세럼','GRAPHIC DESIGN','제품 광고']];
  window.PortfolioData.otherWorks=works;
  Object.assign(window.PortfolioData.sizes,{'palace.webp':[750,500],'business.webp':[1400,1050],'exhibition.webp':[1350,900],'serum.webp':[1950,1300]});
  const workDescriptions={
    'palace.webp':'나뭇가지 아래 놓인 유리 구슬 속에 별빛과 눈 덮인 궁전을 합성한 모습',
    'business.webp':'벽에 걸린 액자 속 입체적인 숫자 3과 푸른 리본이 교차하는 홍보 포스터',
    'exhibition.webp':'검은 바탕에 그림과 흰색 정보 칸을 배치한 전시 안내 카드 네 장을 마름모 모양으로 펼친 모습',
    'serum.webp':'거리의 광고판에 분홍색 장미와 세럼을 배치한 아이소이 제품 광고'
  };
  const workList=`<div class="tr__container p-work-fallback" ><div class="p-work-grid">${works.map(([file,title,type,role])=>`<figure>${image(file,workDescriptions[file]||title)}<figcaption><h3>${title}</h3><span>${type}</span><p>${role}</p></figcaption></figure>`).join('')}</div></div>`;
  const historyEntries=window.PortfolioData.history;
  const history=`<div class="p-history-stage"><header class="p-history-intro"><span class="p-kicker">06 / HISTORY</span><h2>나를 이루는<br>경험들.</h2></header><div class="history-sun" aria-hidden="true"></div><div class="p-history-orbit" aria-hidden="true">${historyEntries.map(([title,type],i)=>`<div class="history-spoke"><div class="p-history-card" data-topic="${i}"><span>${type}</span><strong>${title}</strong><small>${String(i+1).padStart(2,'0')}</small></div></div>`).join('')}</div><div class="p-history-stories">${historyEntries.map(([title,type,body,heading],i)=>`<article class="p-history-topic" data-topic="${i}"><span class="p-kicker">${type}</span><h3>${heading}</h3><p>${body}</p></article>`).join('')}</div></div>`;
  const career=`<div class="tr__container"><span class="p-kicker">07 / CAREER GOAL</span><div class="p-career-intro"><h2>고르는 순간부터<br><span class="p-keep-phrase">즐거울 수 있도록.</span></h2><p>조건을 비교하고 취향에 맞는 것을 발견하는 과정을 좋아합니다. 선택에 필요한 정보가 제때 보이고, 조금 더 둘러보고 싶은 서비스를 만들고 싶습니다.</p></div><div class="p-faq">${[
    ['어떤 분야에 관심이 있나요?','출판과 게임, OTT, 커머스에 관심이 있습니다. 책 한 권이나 노래 한 곡을 발견하고, 내 취향에 맞을지 살피는 순간에 특히 관심이 갑니다. 이음에서는 내 목소리에 어울리는 곡을 찾는 과정부터 설계했습니다.'],
    ['어떤 경험을 만들고 싶나요?','사용자가 화면의 사용법을 익히는 데 쓰는 시간을 줄이고, 그 사람이 원래 즐기고 싶었던 활동에 집중하게 하는 것입니다. 동시에 평범한 일상에 작은 재미를 주는 디자인을 하고 싶습니다.'],
    ['어떤 디자이너로 일하고 싶나요?','화면을 설계하고 직접 구현하며, 실제 사용에서도 의도한 경험이 이어지는지 확인하고 싶습니다.']
  ].map(([q,a],i)=>`<details name="goals" ${i===0?"open":""}><summary><span>0${i+1}</span><h3>${q}</h3><b aria-hidden="true">+</b></summary><p>${a}</p></details>`).join('')}</div></div>`;

  function useScene(root, kind) {
    const ready=useReady();
    React.useLayoutEffect(()=>{
      if(!ready || !root.current)return;
      const mm=gsap.matchMedia();
      mm.add({desktop:'(min-width: 768px)',mobile:'(max-width: 767px)',motion:'(prefers-reduced-motion: no-preference)'},context=>{
        if(!context.conditions.motion || !window.PortfolioWebGLAvailable)return;
        const ctx=gsap.context(()=>{
          if(kind==='history'){
            const stage=root.current.querySelector('.p-history-stage'),orbit=root.current.querySelector('.p-history-orbit');
            const cards=[...root.current.querySelectorAll('.p-history-card')],stories=[...root.current.querySelectorAll('.p-history-topic')];
            const mobile=innerWidth<768,w=innerWidth,ht=innerHeight,n=cards.length;
            const radius=Math.min(w*.29,ht*.29),largeRadius=mobile&&ht>w?Math.max(w*.88,ht*.38):Math.max(w*.52,ht*.62);
              const half=Math.floor(n/2), step=180/n;
              const slot=i=>i>half?i-n:i;
              const angle=i=>slot(i)*Math.PI*2/n;
              const rowScale=Math.min(1.05,w*.84/n/cards[0].offsetWidth);
            gsap.set(stories,{opacity:0,visibility:'hidden'});
            // Distribute the topic cards around the introduction, keeping its center readable.
              const scatter=[[-.34,-.22],[-.05,-.31],[.31,-.24],[.34,.13],[.13,.33],[-.16,.25],[-.36,.08]];
              cards.forEach((card,i)=>gsap.set(card,{x:scatter[i][0]*w,y:scatter[i][1]*ht,rotation:[-9,4,11,-6,8,-7,5][i],scale:mobile?.82:.9}));
            const introText=[...root.current.querySelectorAll('.p-history-intro .p-kicker,.p-history-intro h2')].map(e=>e.getBoundingClientRect());
            const titleBox={left:Math.min(...introText.map(r=>r.left))-16,right:Math.max(...introText.map(r=>r.right))+16,top:Math.min(...introText.map(r=>r.top))-20,bottom:Math.max(...introText.map(r=>r.bottom))+20};
            cards.forEach(card=>{
              const rect=card.getBoundingClientRect();
              if(rect.left<titleBox.right&&rect.right>titleBox.left&&rect.top<titleBox.bottom&&rect.bottom>titleBox.top){
                const above=(rect.top+rect.bottom)<(titleBox.top+titleBox.bottom);
                gsap.set(card,{y:Number(gsap.getProperty(card,'y'))+(above?titleBox.top-rect.bottom:titleBox.bottom-rect.top)});
              }
            });
            const tl=gsap.timeline();
            const pinOptions={trigger:root.current,start:'top top',end:()=>'+='+innerHeight*(historyEntries.length+3),pin:stage,refreshPriority:-1,scrub:true,invalidateOnRefresh:true};
            tl.to(root.current.querySelector('header'),{opacity:0,duration:.4},.25);
            cards.forEach((card,i)=>{
                tl.to(card,{x:(i-half)*w*.92/n,y:0,rotation:0,scale:rowScale,duration:1},.6);
                tl.to(card,{x:Math.sin(angle(i))*radius,y:-Math.cos(angle(i))*radius,rotation:slot(i)*2*step,scale:mobile?.78:.96,duration:1.04,ease:'power2.inOut'},2.04);
                const arc=angle(i)/2;
                tl.to(card,{x:Math.sin(arc)*largeRadius,y:-Math.cos(arc)*largeRadius,rotation:slot(i)*step,scale:mobile?1:1.2,duration:1.2},3.2);
                // Wrap the outermost card only while outside the visible arc.
                const crossing=slot(i)+half+1;
                if(crossing<n)tl.set(card.parentNode,{rotation:180},4.2+crossing*1.4+.16);
            });
              // Keep the selected card below the real header, including landscape phones.
              const arcY=()=>{
                const nav=document.querySelector('#nav')?.getBoundingClientRect().bottom||0;
                const halfCard=cards[0].offsetHeight*(mobile?.5:.6);
                return largeRadius+Math.max(innerHeight*.28,nav+halfCard+8)-innerHeight*.5;
              };
              tl.to(orbit,{y:arcY,duration:1.2},3.2);
            stories.forEach((story,i)=>{
              const at=4.2+i*1.4;
              // Finish selecting the topic before its story appears; reverse scroll retraces this order.
                tl.to(orbit,{rotation:-i*step,duration:.32,ease:'power1.inOut'},at);
              tl.set(story,{visibility:'visible'},at+.14).to(story,{opacity:1,duration:.18},at+.14);
              // Clear the outgoing text before the next story enters this same space.
              if(i<stories.length-1)tl.to(story,{opacity:0,duration:.2},at+1.31).set(story,{visibility:'hidden'},at+1.51);
            });
            tl.to({}, {duration:.6});
            ScrollTrigger.create({...pinOptions,animation:tl});
          }
        },root);
        return ()=>ctx.revert();
      });
      let refreshTimer;
      const refresh=()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>ScrollTrigger.refresh(),180)};
      root.current.addEventListener('load',refresh,true);
      const id=setTimeout(()=>ScrollTrigger.refresh(),600);
      return()=>{root.current?.removeEventListener('load',refresh,true);clearTimeout(refreshTimer);clearTimeout(id);mm.revert()};
    },[ready]);
  }
  function Selected(){const ref=React.useRef(null);const ready=useReady();
    React.useLayoutEffect(()=>{
      if(!ready)return;
      const root=ref.current;
      const dialog=document.createElement('dialog');
      dialog.className='p-screen-dialog';
      dialog.setAttribute('data-lenis-prevent','');
      dialog.setAttribute('aria-label','프로젝트 화면 크게 보기');
      const bar=document.createElement('header');
      const title=document.createElement('p');
      const close=document.createElement('button');
      close.type='button';close.textContent='닫기';close.autofocus=true;
      const viewport=document.createElement('div');
      viewport.className='p-screen-dialog-viewport';
      viewport.setAttribute('data-lenis-prevent','');
      viewport.tabIndex=0;
      viewport.setAttribute('aria-label','원본 화면. 넘치는 부분은 스크롤하여 확인할 수 있습니다.');
      bar.append(title,close);dialog.append(bar,viewport);root.append(dialog);
      let opener=null,previousOverflow=null;
      const buttons=[];
      root.querySelectorAll('.p-case-editorial figure').forEach(figure=>{
        const picture=figure.querySelector(':scope > img, .p-compare-screen > img');
        const caption=figure.querySelector('figcaption');
        if(!picture||!caption)return;
        const button=document.createElement('button');
        button.type='button';button.className='p-screen-enlarge';
        button.textContent='화면 크게 보기';
        button.setAttribute('aria-haspopup','dialog');
        button.setAttribute('aria-label',picture.alt+' — 화면 크게 보기');
        const open=()=>{
          opener=button;title.textContent=picture.alt;
          const enlarged=picture.cloneNode();
          enlarged.removeAttribute('class');enlarged.loading='eager';
          viewport.replaceChildren(enlarged);dialog.showModal();
          previousOverflow=document.documentElement.style.overflow;
          document.documentElement.style.overflow='hidden';
          viewport.scrollTo(0,0);
        };
        button.addEventListener('click',open);caption.append(button);
        buttons.push({button,open});
      });
      const dismiss=()=>dialog.close();
      const backdrop=event=>{if(event.target===dialog)dismiss()};
      const pan=event=>{
        const moves={ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80],PageUp:[0,-viewport.clientHeight*.8],PageDown:[0,viewport.clientHeight*.8]};
        const move=moves[event.key];
        if(move){event.preventDefault();event.stopPropagation();viewport.scrollBy({left:move[0],top:move[1],behavior:'instant'})}
      };
      const restore=()=>{
        if(previousOverflow!==null){document.documentElement.style.overflow=previousOverflow;previousOverflow=null}
        viewport.replaceChildren();if(opener?.isConnected)opener.focus({preventScroll:true});
      };
      close.addEventListener('click',dismiss);
      dialog.addEventListener('click',backdrop);
      dialog.addEventListener('close',restore);
      viewport.addEventListener('keydown',pan);
      return()=>{if(dialog.open)restore();buttons.forEach(({button,open})=>{button.removeEventListener('click',open);button.remove()});dialog.remove()};
    },[ready]);
    React.useLayoutEffect(()=>{
      const root=ref.current;
      let layoutFrame=0;
      const setFailed=(video,failed)=>{
        const fallback=video.closest('figure')?.querySelector('.p-video-fallback');
        if(!fallback)return;
        const changed=video.hidden!==failed;
        const hadFocus=video.contains(document.activeElement)||document.activeElement===video;
        video.hidden=failed;
        fallback.hidden=!failed;
        if(failed){video.pause();if(hadFocus)fallback.querySelector('button').focus({preventScroll:true})}
        if(changed){cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(()=>ScrollTrigger.refresh())}
      };
      const onError=event=>{
        const video=event.target.matches?.('video')?event.target:event.target.closest?.('video');
        if(video)setFailed(video,true);
      };
      const onReady=event=>{
        if(!event.target.matches?.('video'))return;
        const video=event.target;
        const focused=video.closest('figure')?.querySelector('[data-video-retry]')===document.activeElement;
        setFailed(video,false);
        if(focused){
          video.focus({preventScroll:true});
          if(video.closest('.no-passage'))video.scrollIntoView({block:'center',behavior:'instant'});
        }
      };
      const onRetry=event=>{
        const button=event.target.closest?.('[data-video-retry]');
        if(!button)return;
        const video=button.closest('figure').querySelector('video');
        video.load();
      };
      root.addEventListener('error',onError,true);
      root.addEventListener('loadedmetadata',onReady,true);
      root.addEventListener('click',onRetry);
      root.querySelectorAll('video').forEach(video=>{if(video.error||video.networkState===HTMLMediaElement.NETWORK_NO_SOURCE)setFailed(video,true)});
      return()=>{cancelAnimationFrame(layoutFrame);root.removeEventListener('error',onError,true);root.removeEventListener('loadedmetadata',onReady,true);root.removeEventListener('click',onRetry)};
    },[]);
    React.useLayoutEffect(()=>{
      if(ready)return window.mountPassage(ref.current,ScrollTrigger)
    },[ready])
    // The scroll controller moves real sections. Keep the same DOM when readiness changes.
    return React.useMemo(()=>h('section',{id:'selected-works',ref,className:'p-selected',dangerouslySetInnerHTML:{__html:selected}}),[])
  }
  function History(){const ref=React.useRef(null);useScene(ref,'history');return h('section',{id:'history',ref,className:'p-history',dangerouslySetInnerHTML:{__html:history}})}
  function Career(){
    function showQuestion(event){
      const question=event.target.closest('summary')
      if(!question)return
      const item=question.parentElement
      requestAnimationFrame(()=>{
        if(!item.isConnected)return
        const top=Math.max(0,document.querySelector('#nav')?.getBoundingClientRect().bottom||0)+12
        const rect=item.getBoundingClientRect()
        const delta=rect.top<top ? rect.top-top :
          Math.min(rect.top-top,Math.max(0,rect.bottom-innerHeight+12))
        if(Math.abs(delta)>1)scrollBy({top:delta,behavior:'instant'})
      })
    }
    return h('section',{id:'career-goal',className:'p-career',onClick:showQuestion,onKeyDownCapture:event=>{
      const summary=event.target.closest('summary')
      if(summary && (event.key==='Enter'||event.key===' ')){
        event.preventDefault()
        event.stopPropagation()
        if(event.repeat)return
        summary.parentElement.open=!summary.parentElement.open
        showQuestion(event)
      }
    },dangerouslySetInnerHTML:{__html:career}})
  }
  const galleryFallback=h('div',{className:'p-gallery-fallback'},h('header',{className:'tr__container'},h('span',{className:'p-kicker'},'04 / WORKS'),h('h2',null,window.PortfolioData.otherWorksTitle)),h('div',{dangerouslySetInnerHTML:{__html:workList}}));
  function Gallery({Original}){
    const dialog=React.useRef(null);
    const gallery=React.useRef(null);
    const lost=React.useRef(false);
    const restore=React.useRef(false);
    const savedOverflow=React.useRef(null);
    const unlock=()=>{if(savedOverflow.current!==null){document.documentElement.style.overflow=savedOverflow.current;savedOverflow.current=null}};
    const query='(max-width: 767px), (prefers-reduced-motion: reduce)';
    const [fallback,setFallback]=React.useState(()=>matchMedia(query).matches || !window.PortfolioWebGLAvailable);
    React.useEffect(()=>()=>unlock(),[fallback]);
    React.useEffect(()=>{
      const media=matchMedia(query),root=gallery.current;
      const update=()=>{
        const next=lost.current||media.matches||!window.PortfolioWebGLAvailable;
        if(next&&root.querySelector('#dribbble-gallery')){
          const box=root.getBoundingClientRect();
          restore.current=!!dialog.current?.open||(box.top<=0&&box.bottom>innerHeight*.5);
        }
        setFallback(next);
      };
      const onLoss=()=>{lost.current=true;update()};
      root.addEventListener('webglcontextlost',onLoss,true);
      media.addEventListener('change',update);
      return()=>{
        root.removeEventListener('webglcontextlost',onLoss,true);
        media.removeEventListener('change',update);
      };
    },[]);
    React.useLayoutEffect(()=>{
      if(!fallback||!restore.current)return;
      const frame=requestAnimationFrame(()=>{
        restore.current=false;
        const title=gallery.current?.querySelector('.p-gallery-fallback h2');
        if(!title)return;
        title.tabIndex=-1;
        title.focus({preventScroll:true});
        gallery.current.scrollIntoView({block:'start',behavior:'instant'});
        scrollBy(0,gallery.current.getBoundingClientRect().top);
      });
      return()=>cancelAnimationFrame(frame);
    },[fallback]);
    return h('section',{id:'other-works',ref:gallery,onClick:event=>{
      const trigger=event.target.closest('button[aria-controls="other-work-list"]');
      if(trigger&&dialog.current&&!dialog.current.open){
        dialog.current.showModal();
        savedOverflow.current=document.documentElement.style.overflow;
        document.documentElement.style.overflow='hidden';
      }
    }},fallback?galleryFallback:h(React.Fragment,null,
      h(SceneBoundary,{fallback:galleryFallback},h(Original)),
      h('dialog',{ref:dialog,id:'other-work-list',className:'p-works-dialog','data-lenis-prevent':'','aria-labelledby':'p-works-dialog-title',onClose:unlock,onClick:event=>{if(event.target===dialog.current)dialog.current.close()}},
        h('header',null,h('h2',{id:'p-works-dialog-title'},'Other Works'),h('button',{type:'button',onClick:()=>dialog.current.close(),'aria-label':'작업 정보 닫기'},'닫기')),
        h('div',{dangerouslySetInnerHTML:{__html:workList}}))));
  }
  return {Selected,hero:()=>h(CombinedIntro),gallery:Original=>h(Gallery,{Original}),tail:Stone=>h(React.Fragment,null,h(Stone),h(History),h(Career))};
};
