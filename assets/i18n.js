/* ═══════════════════════════════════════════════════════════
   에브리데이 포스트 · 5개 국어 사전 (ko · en · ja · zh · es)
   0원 정적 i18n — 서버도 번역 API도 쓰지 않습니다.
   · 상단 언어 선택기와 ?lang= / localStorage 로 언어를 고릅니다.
   · <요소 data-i18n="키">      → 글자만 바꿉니다(textContent)
   · <요소 data-i18n-html="키"> → 태그가 있는 문장을 그대로 넣습니다
   · 코너 칩·카드 제목은 SECTIONS[id] 에서 langs 언어로 골라 씁니다.
   새 언어를 넣으려면 LANGS 에 한 줄, UI·SECTIONS·OMOK·BRAIN 에 그 언어 몫을 더하면 됩니다.
   ═══════════════════════════════════════════════════════════ */
window.EPI18N = (function () {
  'use strict';

  var LANGS = [
    { code: 'ko', name: '한국어', short: '한국어', flag: '🇰🇷' },
    { code: 'en', name: 'English', short: 'EN', flag: '🇺🇸' },
    { code: 'ja', name: '日本語', short: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', short: '中文', flag: '🇨🇳' },
    { code: 'es', name: 'Español', short: 'ES', flag: '🇪🇸' }
  ];

  var UI = {
    ko: {
      brand1: '에브리데이', brand2: '포스트',
      tagline: '매일 아침 7시 · 세대를 잇는 일간지',
      title: '에브리데이 포스트 · 매일 아침 7시, 세대를 잇는 일간지',
      prev: '이전', next: '다음', archive: '지난 호',
      copy: '📋 링크 복사', send: '📱 친구에게 보내기', copied: '✓ 복사했어요',
      copyToast: '링크를 복사했어요. 붙여넣기만 하면 됩니다.',
      sendToast: '복사했어요. 카카오톡·문자에 붙여넣어 보내세요.',
      copyFail: '복사가 잘 되지 않았습니다. 주소창의 주소를 길게 눌러 복사해 주세요.',
      font: '보통', fontNormal: '보통', fontLarge: '크게', fontXLarge: '아주 크게',
      fontTitle: '글자 크기 바꾸기', fontToast: '글자를 ‘{size}’로 바꿨습니다.',
      stamp: '출석', stampTitle: '오늘의 출석 도장',
      stampFirst: '도장을 찍었습니다. 내일 다시 오시면 <b>이틀째</b>가 됩니다.',
      stampMulti: '오늘로 <b>{n}일 연속</b> 출석하셨어요. 내일도 같은 자리에서 기다리겠습니다.',
      stampFoot: '이 기기에만 기억합니다. 내일 또 오시면 하루가 더 쌓입니다.',
      langTitle: '언어 선택 · Language',
      about: '이 신문에 대하여',
      loading: '오늘의 신문을 펼치고 있습니다…',
      more: '자세히 보기',
      notice: '이 코너는 한국어로 실려 있습니다. 다섯 개 국어로 읽으시려면 <b>K-컬처</b> 코너를 봐 주세요.',
      quoteKicker: '명언', quoteTitle: '오늘의 마음 한 줄', quoteSub: '{author}의 말 · 매일 아침 한 줄',
      home: '홈', homeTitle: '첫 장(오늘의 마음 한 줄)으로 가기',
      install: '홈 화면에 깔기', installSub: '아이콘만 누르면 바로 열립니다',
      installLead: '아이콘만 누르면 신문이 바로 열립니다. 설치비도 회원가입도 없습니다.',
      installAndroid: '① 오른쪽 위 <b>⋮</b>를 누릅니다<br>② <b>홈 화면에 추가</b>를 고릅니다<br>③ <b>추가</b>를 누릅니다',
      installIphone: '① Safari 아래쪽 가운데(화면에 따라 위쪽) <b>공유</b>(□↑)를 누릅니다<br>② <b>홈 화면에 추가</b>를 고릅니다<br>③ 오른쪽 위 <b>추가</b>를 누릅니다',
      installInApp: '지금은 카카오톡·네이버 같은 앱 안에서 열려 있어 바로 깔 수 없습니다. 오른쪽 위 <b>⋯</b>를 눌러 <b>Chrome으로 열기</b>(또는 브라우저에서 열기)를 한 뒤 다시 눌러 주세요.',
      installIosInApp: '① 지금은 아이폰 앱 안 브라우저입니다. 오른쪽 위 <b>⋯</b>를 눌러 <b>Safari로 열기</b>를 고릅니다<br>② Safari가 열리면 아래쪽 가운데(또는 위쪽) <b>공유</b>(□↑)를 누릅니다<br>③ <b>홈 화면에 추가</b>를 고르고, 오른쪽 위 <b>추가</b>를 누릅니다',
      installDesktop: '크롬 주소창 오른쪽의 <b>설치</b> 아이콘을 누르거나, <b>⋮ → 에브리데이 포스트 설치</b>를 고르세요.',
      installClose: '알겠습니다', installDone: '홈 화면에 깔았습니다. 이제 아이콘만 누르면 바로 열립니다.',
      installDismiss: '이 안내 닫기',
      omokRecord: '전적', omokRate: '승률',
      errTitle: '지면을 펼치지 못했습니다',
      errBody: '오늘 호의 파일을 불러오지 못했습니다. 잠시 뒤 새로 고침해 주세요.',
      errList: '지난 호 목록(data/issues.json)을 불러오지 못했습니다.',
      lbTitle: '그림 크게 보기',
      lbClose: '닫기',
      lbIn: '확대', lbOut: '축소', lbReset: '원래대로',
      lbZoomFmt: '{z}배',
      lbBadge: '🔍 그림 눌러 크게 보기',
      lbOpen: '크게 보기',
      lbTools: '그림 확대와 축소',
      lbHint: '두 번 눌러 확대 · 손가락으로 밀어 옆으로 옮기기'
    },
    en: {
      brand1: 'Everyday', brand2: 'Post',
      tagline: 'Every morning at 7 · a daily paper that connects generations',
      title: 'Everyday Post · Every morning at 7, a paper for every generation',
      prev: 'Previous', next: 'Next', archive: 'Past issues',
      copy: '📋 Copy link', send: '📱 Share with a friend', copied: '✓ Copied',
      copyToast: 'Link copied. Just paste it where you like.',
      sendToast: 'Copied. Paste it into your message app and send.',
      copyFail: 'Copying did not work. Press and hold the address bar to copy it.',
      font: 'Normal', fontNormal: 'Normal', fontLarge: 'Large', fontXLarge: 'Largest',
      fontTitle: 'Change text size', fontToast: 'Text size set to “{size}”.',
      stamp: 'Days', stampTitle: 'Today’s attendance stamp',
      stampFirst: 'Stamped. Come back tomorrow and it becomes <b>two days</b>.',
      stampMulti: '<b>{n} days in a row</b> now. See you in the same place tomorrow.',
      stampFoot: 'Remembered only on this device. Each visit adds a day.',
      langTitle: 'Language · 언어 선택',
      about: 'About this paper',
      loading: 'Opening today’s paper…',
      more: 'Read more',
      notice: 'This section is in Korean. To read in five languages, open the <b>K-Culture</b> section.',
      quoteKicker: 'Thought', quoteTitle: 'One line for today', quoteSub: 'Words of {author} · one line each morning',
      home: 'Home', homeTitle: 'Back to the first page (today’s thought)',
      install: 'Add to Home Screen', installSub: 'Tap the icon to open it right away',
      installLead: 'Tap the icon and the paper opens right away. No fee, no sign-up.',
      installAndroid: '① Tap <b>⋮</b> at the top right<br>② Choose <b>Add to Home screen</b><br>③ Tap <b>Add</b>',
      installIphone: '① Tap <b>Share</b> (□↑) at the bottom center of Safari (or the top on some iPhones)<br>② Choose <b>Add to Home Screen</b><br>③ Tap <b>Add</b> at the top right',
      installInApp: 'You are reading this inside an app such as KakaoTalk or Naver, so it cannot be added here. Tap <b>⋯</b> at the top right, choose <b>Open in Chrome</b> (or Open in browser), then tap this button again.',
      installIosInApp: '① You are in an iPhone in-app browser. Tap <b>⋯</b> at the top right and choose <b>Open in Safari</b><br>② When Safari opens, tap <b>Share</b> (□↑) at the bottom center (or the top)<br>③ Choose <b>Add to Home Screen</b>, then tap <b>Add</b> at the top right',
      installDesktop: 'Click the <b>install</b> icon at the right of the Chrome address bar, or choose <b>⋮ → Install Everyday Post</b>.',
      installClose: 'Got it', installDone: 'Added to your Home Screen. Tap the icon to open it right away.',
      installDismiss: 'Hide this tip',
      omokRecord: 'Record', omokRate: 'Win rate',
      errTitle: 'The page could not be opened',
      errBody: 'Today’s issue did not load. Please refresh in a moment.',
      errList: 'The archive list did not load.',
      lbTitle: 'Enlarged view',
      lbClose: 'Close',
      lbIn: 'Zoom in', lbOut: 'Zoom out', lbReset: 'Reset',
      lbZoomFmt: '{z}×',
      lbBadge: '🔍 Tap the picture to see it larger',
      lbOpen: 'See larger',
      lbTools: 'Zoom the picture in and out',
      lbHint: 'Double-tap to zoom · drag to move around'
    },
    ja: {
      brand1: 'エブリデイ', brand2: 'ポスト',
      tagline: '毎朝7時 · 世代をつなぐ日刊紙',
      title: 'エブリデイ・ポスト · 毎朝7時、世代をつなぐ日刊紙',
      prev: '前へ', next: '次へ', archive: 'バックナンバー',
      copy: '📋 リンクをコピー', send: '📱 友だちに送る', copied: '✓ コピーしました',
      copyToast: 'リンクをコピーしました。貼り付けてお使いください。',
      sendToast: 'コピーしました。メッセージに貼り付けて送ってください。',
      copyFail: 'コピーできませんでした。アドレスバーを長押ししてコピーしてください。',
      font: 'ふつう', fontNormal: 'ふつう', fontLarge: '大きく', fontXLarge: 'もっと大きく',
      fontTitle: '文字の大きさを変える', fontToast: '文字を「{size}」にしました。',
      stamp: '出席', stampTitle: '今日の出席スタンプ',
      stampFirst: 'スタンプを押しました。明日も来ると<b>二日目</b>になります。',
      stampMulti: '今日で<b>{n}日連続</b>の出席です。明日も同じ場所でお待ちしています。',
      stampFoot: 'この端末だけに記憶します。来るたびに一日増えます。',
      langTitle: '言語 · Language',
      about: 'この新聞について',
      loading: '今日の新聞を開いています…',
      more: '詳しく見る',
      notice: 'このコーナーは韓国語です。五つの言語で読むには<b>K-カルチャー</b>をご覧ください。',
      quoteKicker: '名言', quoteTitle: '今日の心の一行', quoteSub: '{author}の言葉 · 毎朝一行',
      home: 'ホーム', homeTitle: '最初のページ（今日のひと言）へ',
      install: 'ホーム画面に追加', installSub: 'アイコンを押すだけで開きます',
      installLead: 'アイコンを押すだけで新聞が開きます。費用も会員登録もいりません。',
      installAndroid: '① 右上の <b>⋮</b> を押します<br>② <b>ホーム画面に追加</b> を選びます<br>③ <b>追加</b> を押します',
      installIphone: '① Safari の下中央（機種によっては上）の <b>共有</b>（□↑）を押します<br>② <b>ホーム画面に追加</b> を選びます<br>③ 右上の <b>追加</b> を押します',
      installInApp: 'いまはカカオトークやネイバーなどのアプリ内で開いているため、追加できません。右上の <b>⋯</b> から <b>Chrome で開く</b>（またはブラウザで開く）を選び、もう一度押してください。',
      installIosInApp: '① いまは iPhone のアプリ内ブラウザです。右上の <b>⋯</b> から <b>Safari で開く</b> を選びます<br>② Safari が開いたら、下中央（または上）の <b>共有</b>（□↑）を押します<br>③ <b>ホーム画面に追加</b> を選び、右上の <b>追加</b> を押します',
      installDesktop: 'Chrome のアドレスバー右の <b>インストール</b> アイコンを押すか、<b>⋮ → Everyday Post をインストール</b> を選びます。',
      installClose: 'わかりました', installDone: 'ホーム画面に追加しました。アイコンを押すだけで開きます。',
      installDismiss: 'この案内を閉じる',
      omokRecord: '戦績', omokRate: '勝率',
      errTitle: '紙面を開けませんでした',
      errBody: '今日号を読み込めませんでした。少し時間をおいて再読み込みしてください。',
      errList: 'バックナンバーの一覧を読み込めませんでした。',
      lbTitle: '絵を大きく見る',
      lbClose: '閉じる',
      lbIn: '拡大', lbOut: '縮小', lbReset: '元に戻す',
      lbZoomFmt: '{z}倍',
      lbBadge: '🔍 絵を押して大きく見る',
      lbOpen: '大きく見る',
      lbTools: '絵の拡大と縮小',
      lbHint: 'ダブルタップで拡大 · 指で動かして見る'
    },
    zh: {
      brand1: '每日', brand2: '邮报',
      tagline: '每天早上7点 · 连接世代的日报',
      title: '每日邮报 · 每天早上7点，连接世代的报纸',
      prev: '上一篇', next: '下一篇', archive: '往期',
      copy: '📋 复制链接', send: '📱 分享给朋友', copied: '✓ 已复制',
      copyToast: '链接已复制，粘贴即可使用。',
      sendToast: '已复制，粘贴到聊天窗口发送即可。',
      copyFail: '复制失败，请长按地址栏复制。',
      font: '普通', fontNormal: '普通', fontLarge: '大', fontXLarge: '特大',
      fontTitle: '调整字号', fontToast: '字号已设为「{size}」。',
      stamp: '签到', stampTitle: '今日签到印章',
      stampFirst: '已盖章。明天再来就是<b>第二天</b>。',
      stampMulti: '今天是<b>连续第{n}天</b>签到。明天同一位置等您。',
      stampFoot: '仅记录在这台设备上，每来一次多一天。',
      langTitle: '语言 · Language',
      about: '关于这份报纸',
      loading: '正在打开今天的报纸…',
      more: '详情',
      notice: '本栏为韩文。想用五种语言阅读，请看<b>K文化</b>栏目。',
      quoteKicker: '名言', quoteTitle: '今日心语', quoteSub: '{author}的话 · 每天一句',
      home: '首页', homeTitle: '回到第一页（今日一句）',
      install: '添加到主屏幕', installSub: '点一下图标就能打开',
      installLead: '点一下图标就能打开报纸。不收费，也不用注册。',
      installAndroid: '① 点右上角 <b>⋮</b><br>② 选择 <b>添加到主屏幕</b><br>③ 点 <b>添加</b>',
      installIphone: '① 点 Safari 底部中间（部分机型在上方）的 <b>分享</b>（□↑）<br>② 选择 <b>添加到主屏幕</b><br>③ 点右上角 <b>添加</b>',
      installInApp: '现在是在 KakaoTalk、Naver 等应用内打开，无法直接添加。请点右上角 <b>⋯</b>，选择 <b>在 Chrome 中打开</b>（或在浏览器中打开），再点一次。',
      installIosInApp: '① 现在是在 iPhone 应用内浏览器中。请点右上角 <b>⋯</b>，选择 <b>在 Safari 中打开</b><br>② 打开 Safari 后，点底部中间（或上方）的 <b>分享</b>（□↑）<br>③ 选择 <b>添加到主屏幕</b>，再点右上角 <b>添加</b>',
      installDesktop: '点 Chrome 地址栏右侧的 <b>安装</b> 图标，或选择 <b>⋮ → 安装 Everyday Post</b>。',
      installClose: '知道了', installDone: '已添加到主屏幕。点一下图标就能打开。',
      installDismiss: '关闭此提示',
      omokRecord: '战绩', omokRate: '胜率',
      errTitle: '无法打开版面',
      errBody: '今天的报纸未能加载，请稍后刷新。',
      errList: '往期列表未能加载。',
      lbTitle: '放大查看图片',
      lbClose: '关闭',
      lbIn: '放大', lbOut: '缩小', lbReset: '恢复原状',
      lbZoomFmt: '{z}倍',
      lbBadge: '🔍 点击图片放大看',
      lbOpen: '放大查看',
      lbTools: '放大与缩小图片',
      lbHint: '双击放大 · 拖动查看各处'
    },
    es: {
      brand1: 'Everyday', brand2: 'Post',
      tagline: 'Cada mañana a las 7 · un diario que une generaciones',
      title: 'Everyday Post · cada mañana a las 7, un diario para todas las edades',
      prev: 'Anterior', next: 'Siguiente', archive: 'Ediciones',
      copy: '📋 Copiar enlace', send: '📱 Compartir', copied: '✓ Copiado',
      copyToast: 'Enlace copiado. Pégalo donde quieras.',
      sendToast: 'Copiado. Pégalo en tu aplicación de mensajes.',
      copyFail: 'No se pudo copiar. Mantén pulsada la barra de direcciones.',
      font: 'Normal', fontNormal: 'Normal', fontLarge: 'Grande', fontXLarge: 'Máximo',
      fontTitle: 'Cambiar el tamaño del texto', fontToast: 'Texto en «{size}».',
      stamp: 'Días', stampTitle: 'Sello de asistencia de hoy',
      stampFirst: 'Sellado. Si vuelves mañana serán <b>dos días</b>.',
      stampMulti: '<b>{n} días seguidos</b>. Te espero mañana en el mismo sitio.',
      stampFoot: 'Se guarda solo en este dispositivo. Cada visita suma un día.',
      langTitle: 'Idioma · Language',
      about: 'Sobre este diario',
      loading: 'Abriendo el diario de hoy…',
      more: 'Ver más',
      notice: 'Esta sección está en coreano. Para leer en cinco idiomas, abre <b>K-Cultura</b>.',
      quoteKicker: 'Pensamiento', quoteTitle: 'Una línea para hoy', quoteSub: 'Palabras de {author} · una línea cada mañana',
      home: 'Inicio', homeTitle: 'Volver a la primera página (la frase de hoy)',
      install: 'Añadir a la pantalla de inicio', installSub: 'Pulse el icono y se abre al instante',
      installLead: 'Pulse el icono y el diario se abre al instante. Sin coste y sin registro.',
      installAndroid: '① Pulse <b>⋮</b> arriba a la derecha<br>② Elija <b>Añadir a la pantalla de inicio</b><br>③ Pulse <b>Añadir</b>',
      installIphone: '① Pulse <b>Compartir</b> (□↑) abajo en el centro de Safari (o arriba en algunos iPhone)<br>② Elija <b>Añadir a la pantalla de inicio</b><br>③ Pulse <b>Añadir</b> arriba a la derecha',
      installInApp: 'Está viendo esto dentro de una aplicación como KakaoTalk o Naver, así que no se puede añadir aquí. Pulse <b>⋯</b> arriba a la derecha, elija <b>Abrir en Chrome</b> (o Abrir en el navegador) y vuelva a pulsar.',
      installIosInApp: '① Está en el navegador de una app del iPhone. Pulse <b>⋯</b> arriba a la derecha y elija <b>Abrir en Safari</b><br>② Cuando se abra Safari, pulse <b>Compartir</b> (□↑) abajo en el centro (o arriba)<br>③ Elija <b>Añadir a la pantalla de inicio</b> y pulse <b>Añadir</b> arriba a la derecha',
      installDesktop: 'Pulse el icono <b>instalar</b> a la derecha de la barra de direcciones de Chrome o elija <b>⋮ → Instalar Everyday Post</b>.',
      installClose: 'Entendido', installDone: 'Añadido a la pantalla de inicio. Pulse el icono para abrirlo.',
      installDismiss: 'Ocultar este aviso',
      omokRecord: 'Récord', omokRate: 'Victorias',
      errTitle: 'No se pudo abrir la página',
      errBody: 'La edición de hoy no cargó. Actualiza en un momento.',
      errList: 'No se pudo cargar la lista de ediciones.',
      lbTitle: 'Vista ampliada',
      lbClose: 'Cerrar',
      lbIn: 'Acercar', lbOut: 'Alejar', lbReset: 'Restablecer',
      lbZoomFmt: '{z}×',
      lbBadge: '🔍 Toque la imagen para verla más grande',
      lbOpen: 'Ver más grande',
      lbTools: 'Acercar y alejar la imagen',
      lbHint: 'Doble toque para ampliar · arrastre para moverse'
    }
  };

  /* 코너 칩 · 카드 제목 · 부제 (id 로 찾습니다) */
  var SECTIONS = {
    gratitude: {
      ko: { kicker: '감사일기', title: '세 줄 미리 감사 일기', sub: '아침에 먼저 감사 세 줄 · 말로 써도 됩니다' },
      en: { kicker: 'Gratitude', title: 'Three Lines of Thanks', sub: 'Start with three thanks · type or speak' },
      ja: { kicker: '感謝日記', title: '三行の感謝日記', sub: '朝いちばんに感謝を三つ · 話して書いてもOK' },
      zh: { kicker: '感恩日记', title: '三行感恩日记', sub: '清晨先写三句感谢 · 也可以说出来' },
      es: { kicker: 'Gratitud', title: 'Tres líneas de gratitud', sub: 'Empieza con tres gracias · escrito o en voz alta' }
    },
    news: {
      ko: { kicker: '소식', title: '오늘의 소식 — 꼭 챙길 것', sub: '나라·지자체 혜택, 전통시장 나들이와 따뜻한 이야기' },
      en: { kicker: 'News', title: 'Today’s News — What to Check', sub: 'Government and local benefits, a market outing and warm stories' },
      ja: { kicker: 'お知らせ', title: '今日のお知らせ — 知っておきたいこと', sub: '国・自治体の支援、伝統市場の散策と心温まる話' },
      zh: { kicker: '消息', title: '今日消息 — 要留意的事', sub: '国家·地方福利、传统市场一日游与暖心故事' },
      es: { kicker: 'Noticias', title: 'Noticias de hoy — lo que conviene saber', sub: 'Ayudas del Estado y locales, paseo por un mercado e historias cálidas' }
    },
    kculture: {
      ko: { kicker: 'K-컬처', title: '🇰🇷 K-컬처 & K-힐링', sub: '한국 문화 · K-의료·한의학 · 시니어 건강·피부 · 힐링 코스 · 글로벌 문의' },
      en: { kicker: 'K-Culture', title: '🇰🇷 K-Culture & K-Healing', sub: 'Korean culture · K-medicine · senior health · healing routes · global inquiry' },
      ja: { kicker: 'K-カルチャー', title: '🇰🇷 K-カルチャー＆K-ヒーリング', sub: '韓国文化 · K医療・韓方 · シニアの健康 · 癒しコース · 海外からのお問い合わせ' },
      zh: { kicker: 'K文化', title: '🇰🇷 K文化 & K疗愈', sub: '韩国文化 · K医疗·韩方 · 长者健康 · 疗愈路线 · 海外咨询' },
      es: { kicker: 'K-Cultura', title: '🇰🇷 K-Cultura y K-Sanación', sub: 'Cultura coreana · K-medicina · salud sénior · rutas de descanso · consultas' }
    },
    history: {
      ko: { kicker: '역사', title: '📜 오늘의 역사', sub: '국내·해외·인류사 3~4건 · 연도와 사실을 확인한 오늘의 역사' },
      en: { kicker: 'History', title: '📜 Today in History', sub: '3–4 stories from Korea, the world and human history · dates and facts checked' },
      ja: { kicker: '歴史', title: '📜 今日は何の日', sub: '国内・海外・人類史の3〜4話 · 年と事実を確かめた今日の歴史' },
      zh: { kicker: '历史', title: '📜 历史上的今天', sub: '国内·海外·人类史3~4则 · 核对年份与事实的今日历史' },
      es: { kicker: 'Historia', title: '📜 Hoy en la historia', sub: '3–4 historias de Corea, el mundo y la humanidad · fechas y hechos verificados' }
    },
    art: {
      ko: { kicker: '명화', title: '오늘의 명화 큐레이터', sub: '매일 한 점 · 큐레이터의 삼 분 감상' },
      en: { kicker: 'Masterpiece', title: 'Today’s Masterpiece', sub: 'One painting a day · a curator’s three minutes' },
      ja: { kicker: '名画', title: '今日の名画キュレーター', sub: '毎日一点 · キュレーターの3分鑑賞' },
      zh: { kicker: '名画', title: '今日名画讲解', sub: '每天一幅 · 讲解员的三分钟' },
      es: { kicker: 'Pintura', title: 'El cuadro del día', sub: 'Una obra al día · tres minutos del curador' }
    },
    exercise: {
      ko: { kicker: '운동', title: '요일별 맞춤 운동', sub: '요일마다 다른 부위 · 30초씩 세 동작' },
      en: { kicker: 'Exercise', title: 'Exercise for the Day', sub: 'A different part each day · three 30-second moves' },
      ja: { kicker: '運動', title: '今日の運動', sub: '曜日ごとに違う部位 · 30秒ずつ三つ' },
      zh: { kicker: '运动', title: '今日运动', sub: '每天不同部位 · 三个30秒动作' },
      es: { kicker: 'Ejercicio', title: 'Ejercicio del día', sub: 'Una zona distinta cada día · tres movimientos de 30 s' }
    },
    learn: {
      ko: { kicker: '배움', title: '배워보세요', sub: '따라 그리기 · 오늘의 고전 영어 명대사 · 4개국어 한 마디' },
      en: { kicker: 'Learn', title: 'Let’s Learn', sub: 'Draw along · a classic English line · a phrase in four languages' },
      ja: { kicker: '学び', title: '学んでみましょう', sub: 'お絵かき · 今日の英語の名句 · 四か国語のひとこと' },
      zh: { kicker: '学习', title: '一起来学', sub: '一起画 · 今日英语名句 · 四种语言一句话' },
      es: { kicker: 'Aprender', title: 'Vamos a aprender', sub: 'Dibuja · una frase clásica · una frase en cuatro idiomas' }
    },
    slang: {
      ko: { kicker: '세대이해', title: '젊은 세대 이해하기', sub: '요즘 노는 법·유행 + 오늘의 신조어' },
      en: { kicker: 'Generations', title: 'Understanding the Young', sub: 'How young people play now + today’s new slang' },
      ja: { kicker: '世代', title: '若い世代を知る', sub: '最近の遊び方·流行＋今日の新語' },
      zh: { kicker: '世代', title: '了解年轻人', sub: '现在怎么玩·流行＋今日新词' },
      es: { kicker: 'Generaciones', title: 'Entender a los jóvenes', sub: 'Cómo se divierten hoy + jerga del día' }
    },
    listen: {
      ko: { kicker: '책', title: '귀로 듣는 책 · 오늘의 시', sub: '오늘의 시와 고전 낭독 · 손녀·손주 대화' },
      en: { kicker: 'Books', title: 'Books for the Ear · Today’s Poem', sub: 'Today’s poem and a classic tale · read by two children' },
      ja: { kicker: '本', title: '耳で読む本 · 今日の詩', sub: '今日の詩と古典朗読 · 孫娘・孫息子の会話' },
      zh: { kicker: '听书', title: '用耳朵读书 · 今日之诗', sub: '今日之诗与古典朗读 · 孙辈对话' },
      es: { kicker: 'Libros', title: 'Libros para el oído · poema del día', sub: 'Poema del día y un cuento clásico · diálogo de niños' }
    },
    food: {
      ko: { kicker: '밥상', title: '오늘은 뭐 먹을까?', sub: '제철 재료로 끓이는 1인분 건강 밥상' },
      en: { kicker: 'Table', title: 'What’s for Dinner?', sub: 'A one-person healthy meal with what is in season' },
      ja: { kicker: '食卓', title: '今日は何を食べよう？', sub: '旬の材料で作る一人分の健康ごはん' },
      zh: { kicker: '餐桌', title: '今天吃什么？', sub: '用时令食材做的一人份健康餐' },
      es: { kicker: 'Mesa', title: '¿Qué comemos hoy?', sub: 'Una comida saludable para uno con lo de temporada' }
    },
    style: {
      ko: { kicker: '스타일', title: '오늘의 스타일 코디', sub: '내 사진에 나들이·모임·겨울 룩을 입혀 봅니다' },
      en: { kicker: 'Style', title: 'Today’s Style', sub: 'Try outing, gathering and winter looks on your photo' },
      ja: { kicker: 'スタイル', title: '今日のスタイル', sub: '自分の写真に外出·集まり·冬のコーデを' },
      zh: { kicker: '穿搭', title: '今日穿搭', sub: '把出游·聚会·冬季造型放到我的照片上' },
      es: { kicker: 'Estilo', title: 'Estilo del día', sub: 'Prueba looks de paseo, reunión e invierno en tu foto' }
    },
    photo: {
      ko: { kicker: '추억사진', title: '내 사진, 그 시절로 한 장', sub: '혼자 한 장, 둘이 두 장 · 이 기기 안에서만' },
      en: { kicker: 'Old photos', title: 'My Photo, Back in the Day', sub: 'One alone, two together · only on this device' },
      ja: { kicker: '思い出写真', title: 'あの頃の写真に', sub: '一枚でも二枚でも · この端末の中だけで' },
      zh: { kicker: '老照片', title: '我的照片回到那年', sub: '一张或两张 · 只在这台设备里' },
      es: { kicker: 'Fotos de antes', title: 'Mi foto, como en aquel entonces', sub: 'Una o dos fotos · solo en este dispositivo' }
    },
    omok: {
      ko: { kicker: '오목', title: '오목 한판', sub: '컴퓨터와 한판 · 이기면 급수가 오릅니다' },
      en: { kicker: 'Gomoku', title: 'A Game of Gomoku', sub: 'Play the computer · your rank rises when you win' },
      ja: { kicker: '五目並べ', title: '五目並べを一局', sub: 'コンピューターと対局 · 勝つと級が上がります' },
      zh: { kicker: '五子棋', title: '来一局五子棋', sub: '与电脑对弈 · 赢了段位上升' },
      es: { kicker: 'Gomoku', title: 'Una partida de gomoku', sub: 'Juega contra la computadora · subes de rango al ganar' }
    },
    playground: {
      ko: { kicker: '놀이터', title: '두뇌 놀이터', sub: '가로세로 · 칠교놀이 · 산수 · 기억력 꼬리물기' },
      en: { kicker: 'Playground', title: 'Brain Playground', sub: 'Crossword · tangram · numbers · memory chain' },
      ja: { kicker: 'あそび', title: '脳トレ広場', sub: 'クロスワード · タングラム · 計算 · 記憶しりとり' },
      zh: { kicker: '益智', title: '大脑乐园', sub: '填字 · 七巧板 · 算术 · 记忆接龙' },
      es: { kicker: 'Juegos', title: 'Parque cerebral', sub: 'Crucigrama · tangram · cálculo · memoria encadenada' }
    },
    game2048: {
      ko: { kicker: '아미65 2048', title: '🧩 아미65 2048', sub: '128+128 → 아미65 500ml! 숫자를 합쳐 아미65로 진화 · 1등~30등 주간 랭킹 · 매주 1등 아미65 5L' },
      en: { kicker: 'Ami65 2048', title: '🧩 Ami65 2048', sub: '128+128 becomes Ami65 500ml! Merge tiles and evolve · weekly Top 30 ranking · weekly No.1 wins Ami65 5L' },
      ja: { kicker: 'アミ65 2048', title: '🧩 アミ65 2048', sub: '128+128でアミ65 500mlに進化！数字を合わせてアミ65へ · 週間トップ30ランキング · 毎週1位にアミ65 5L' },
      zh: { kicker: '아미65 2048', title: '🧩 아미65 2048', sub: '128+128合成为 아미65 500ml！合成数字进化 · 每周前30名排行榜 · 每周第一名赢 아미65 5L' },
      es: { kicker: 'Ami65 2048', title: '🧩 Ami65 2048', sub: '¡128+128 se convierte en Ami65 500ml! Une los números y evoluciona · ranking semanal Top 30 · el N.º 1 gana Ami65 5L' }
    },
    companion: {
      ko: { kicker: '반려·식물', title: '반려동물 · 반려식물', sub: '강아지·고양이 소통 상식과 접종 계산기 · 내 집에 맞는 식물' },
      en: { kicker: 'Pets·Plants', title: 'Pets & Plants', sub: 'Dog and cat basics, vaccination calculator · a plant for your home' },
      ja: { kicker: 'ペット·植物', title: 'ペットと植物', sub: '犬と猫の基礎知識·ワクチン計算 · 部屋に合う植物' },
      zh: { kicker: '宠物·植物', title: '宠物与植物', sub: '猫狗常识·疫苗计算器 · 适合我家的植物' },
      es: { kicker: 'Mascotas', title: 'Mascotas y plantas', sub: 'Perros y gatos, calculadora de vacunas · una planta para tu casa' }
    }
  };

  /* 오목 판 — 화면 글자 */
  var OMOK = {
    ko: {
      grade: ['18급', '17급', '16급', '15급', '14급', '13급', '12급', '11급', '10급', '9급', '8급', '7급', '6급', '5급', '4급', '3급', '2급', '1급', '초단'],
      record: '전적', win: '승', lose: '패', rate: '승률',
      newGame: '새로 두기 (나는 흑)', undo: '무르기', boardAria: '오목판 — 돌을 놓으려면 판을 누르세요',
      big: '🖥️ 크게 보기 · 게임 시작', exit: '✕ 나가기', undoShort: '↩ 한 수 무르기', newShort: '새 판',
      size13: '13×13 큰 판', size15: '15×15 정식판', zoomIn: '🔍 1.5배 확대', zoomOut: '🔍 원래 크기',
      touchHint: '손가락으로 누른 채 끌어 놓을 자리를 맞추고, 떼면 놓입니다.',
      sizeToast: '{n}×{n} 판으로 바꾸었습니다. 새 판을 시작합니다.', fsAria: '오목 전용 전체 화면 바둑판',
      turnShort: '당신 차례', thinkingShort: '컴퓨터 차례…', winShort: '🎉 이겼습니다! {grade}', loseShort: '컴퓨터가 이겼습니다', drawShort: '비겼습니다', undoneShort: '한 수 물렸습니다',
      turn: '당신 차례입니다. 검은 돌을 놓으세요.',
      thinking: '컴퓨터가 생각하고 있습니다…',
      winMsg: '🎉 이겼습니다! {grade}으로 올랐습니다. 한 판 더 어떠세요?',
      loseMsg: '아쉽습니다. 컴퓨터가 한 수 앞섰습니다. 무르기로 다시 해 보세요.',
      drawMsg: '판이 가득 찼습니다. 비겼습니다.',
      undone: '한 수 물렸습니다. 다시 두십시오.',
      toastWin: '이겼습니다! 이제 {grade}입니다.'
    },
    en: {
      grade: ['18 kyu', '17 kyu', '16 kyu', '15 kyu', '14 kyu', '13 kyu', '12 kyu', '11 kyu', '10 kyu', '9 kyu', '8 kyu', '7 kyu', '6 kyu', '5 kyu', '4 kyu', '3 kyu', '2 kyu', '1 kyu', '1 dan'],
      record: 'Record', win: 'W', lose: 'L', rate: 'Win rate',
      newGame: 'New game (I play black)', undo: 'Undo', boardAria: 'Gomoku board — tap the board to place a stone',
      big: '🖥️ Big screen · Start game', exit: '✕ Exit', undoShort: '↩ Take back a move', newShort: 'New game',
      size13: '13×13 Big board', size15: '15×15 Standard', zoomIn: '🔍 1.5× zoom', zoomOut: '🔍 Fit to screen',
      touchHint: 'Press and drag to the spot you want, then lift your finger to place the stone.',
      sizeToast: 'Switched to the {n}×{n} board. A new game begins.', fsAria: 'Gomoku full-screen board',
      turnShort: 'Your turn', thinkingShort: 'Computer’s turn…', winShort: '🎉 You won! {grade}', loseShort: 'The computer won', drawShort: 'A draw', undoneShort: 'One move taken back',
      turn: 'Your turn. Place a black stone.',
      thinking: 'The computer is thinking…',
      winMsg: '🎉 You won! You are now {grade}. Another game?',
      loseMsg: 'So close — the computer was one move ahead. Try Undo and play again.',
      drawMsg: 'The board is full. A draw.',
      undone: 'One move taken back. Your turn.',
      toastWin: 'You won! You are now {grade}.'
    },
    ja: {
      grade: ['18級', '17級', '16級', '15級', '14級', '13級', '12級', '11級', '10級', '9級', '8級', '7級', '6級', '5級', '4級', '3級', '2級', '1級', '初段'],
      record: '戦績', win: '勝', lose: '敗', rate: '勝率',
      newGame: '新しく打つ（私は黒）', undo: '待った', boardAria: '五目盤 — 盤を押すと石を置きます',
      big: '🖥️ 大きく見る・対局開始', exit: '✕ やめる', undoShort: '↩ 一手戻す', newShort: '新しい対局',
      size13: '13×13 広い盤', size15: '15×15 正式盤', zoomIn: '🔍 1.5倍拡大', zoomOut: '🔍 元の大きさ',
      touchHint: '指で押したまま動かして置く所を合わせ、離すと置けます。',
      sizeToast: '{n}×{n}の盤に変えました。新しい対局を始めます。', fsAria: '五目専用フルスクリーン盤',
      turnShort: 'あなたの番', thinkingShort: 'コンピューターの番…', winShort: '🎉 勝ちました！{grade}', loseShort: 'コンピューターの勝ち', drawShort: '引き分け', undoneShort: '一手戻しました',
      turn: 'あなたの番です。黒石を置いてください。',
      thinking: 'コンピューターが考えています…',
      winMsg: '🎉 勝ちました！{grade}に上がりました。もう一局いかがですか？',
      loseMsg: '残念、コンピューターが一手先でした。「待った」でやり直せます。',
      drawMsg: '盤がいっぱいになりました。引き分けです。',
      undone: '一手戻しました。もう一度どうぞ。',
      toastWin: '勝ちました！いま{grade}です。'
    },
    zh: {
      grade: ['18级', '17级', '16级', '15级', '14级', '13级', '12级', '11级', '10级', '9级', '8级', '7级', '6级', '5级', '4级', '3级', '2级', '1级', '初段'],
      record: '战绩', win: '胜', lose: '负', rate: '胜率',
      newGame: '新开一局（我执黑）', undo: '悔棋', boardAria: '五子棋盘 — 点击棋盘落子',
      big: '🖥️ 大屏查看 · 开始对局', exit: '✕ 退出', undoShort: '↩ 悔一子', newShort: '新开一局',
      size13: '13×13 大盘', size15: '15×15 标准盘', zoomIn: '🔍 放大1.5倍', zoomOut: '🔍 原始大小',
      touchHint: '按住手指拖动到想下的位置，松开即落子。',
      sizeToast: '已换成 {n}×{n} 棋盘，开始新的一局。', fsAria: '五子棋全屏棋盘',
      turnShort: '轮到您了', thinkingShort: '电脑落子…', winShort: '🎉 您赢了！{grade}', loseShort: '电脑赢了', drawShort: '平局', undoneShort: '已悔一子',
      turn: '轮到您了，请落黑子。',
      thinking: '电脑正在思考…',
      winMsg: '🎉 您赢了！升到{grade}。再来一局吗？',
      loseMsg: '可惜，电脑快了半步。可以悔棋再来。',
      drawMsg: '棋盘满了，平局。',
      undone: '已退回一手，请再落子。',
      toastWin: '您赢了！现在是{grade}。'
    },
    es: {
      grade: ['18 kyu', '17 kyu', '16 kyu', '15 kyu', '14 kyu', '13 kyu', '12 kyu', '11 kyu', '10 kyu', '9 kyu', '8 kyu', '7 kyu', '6 kyu', '5 kyu', '4 kyu', '3 kyu', '2 kyu', '1 kyu', '1 dan'],
      record: 'Récord', win: 'V', lose: 'D', rate: 'Victorias',
      newGame: 'Nueva partida (juego con negras)', undo: 'Deshacer', boardAria: 'Tablero de gomoku — toca el tablero para colocar una piedra',
      big: '🖥️ Ver en grande · Empezar', exit: '✕ Salir', undoShort: '↩ Deshacer jugada', newShort: 'Nueva partida',
      size13: '13×13 tablero grande', size15: '15×15 tablero oficial', zoomIn: '🔍 Zoom 1,5×', zoomOut: '🔍 Tamaño normal',
      touchHint: 'Mantén pulsado y arrastra hasta la casilla; al soltar se coloca la piedra.',
      sizeToast: 'Tablero cambiado a {n}×{n}. Empieza una partida nueva.', fsAria: 'Tablero de gomoku a pantalla completa',
      turnShort: 'Tu turno', thinkingShort: 'Turno de la computadora…', winShort: '🎉 ¡Ganaste! {grade}', loseShort: 'Ganó la computadora', drawShort: 'Empate', undoneShort: 'Jugada deshecha',
      turn: 'Tu turno. Coloca una piedra negra.',
      thinking: 'La computadora está pensando…',
      winMsg: '🎉 ¡Ganaste! Ahora eres {grade}. ¿Otra partida?',
      loseMsg: 'Casi: la computadora iba un movimiento por delante. Prueba «Deshacer».',
      drawMsg: 'El tablero está lleno. Empate.',
      undone: 'Un movimiento deshecho. Te toca.',
      toastWin: '¡Ganaste! Ahora eres {grade}.'
    }
  };

  /* 두뇌 놀이터 · 가로세로 — 화면 글자 */
  var BRAIN = {
    ko: {
      modeDaily: '📅 오늘의 학습지', modeRank: '🏅 내 급수 도전',
      tabCross: '가로세로', tabTangram: '칠교놀이', tabMath: '산수·수 논리', tabMemory: '기억력 꼬리물기',
      check: '정답 확인', hint: '한 칸 보기', reveal: '모두 보기',
      crossGuide: '네모 칸을 누르고 힌트대로 단어를 쓰세요.',
      across: '가로', down: '세로', clueLen: '{n}글자', clueTag: '{n}번 {dir}',
      rotate: '↻ 45도 돌리기', tgHelp: '한 조각 도와주기', tgReset: '처음부터',
      tgGoal: '조각을 눌러 고른 뒤, 판의 빈칸을 눌러 보세요.',
      memStart: '시작', memSpeak: '🔊 읽어 주기', memAgain: '다시 보기',
      memGuide: '‘시작’을 누르면 장바구니가 하나씩 늘어납니다. 순서 그대로 따라 눌러 보세요.',
      erase: '지우기', ok: '확인'
    },
    en: {
      modeDaily: '📅 Today’s worksheet', modeRank: '🏅 My rank challenge',
      tabCross: 'Crossword', tabTangram: 'Tangram', tabMath: 'Numbers', tabMemory: 'Memory chain',
      check: 'Check answers', hint: 'Reveal one', reveal: 'Reveal all',
      crossGuide: 'Tap a box and type the word from the hint.',
      across: 'Across', down: 'Down', clueLen: '{n} letters', clueTag: 'No. {n} {dir}',
      rotate: '↻ Rotate 45°', tgHelp: 'Place one piece', tgReset: 'Start over',
      tgGoal: 'Tap a piece, then tap an empty spot on the board.',
      memStart: 'Start', memSpeak: '🔊 Read aloud', memAgain: 'Show again',
      memGuide: 'Press Start and the basket grows by one. Tap them in the same order.',
      erase: 'Erase', ok: 'OK'
    },
    ja: {
      modeDaily: '📅 今日の学習シート', modeRank: '🏅 級チャレンジ',
      tabCross: 'クロスワード', tabTangram: 'タングラム', tabMath: '計算', tabMemory: '記憶しりとり',
      check: '答え合わせ', hint: '一マス見る', reveal: '全部見る',
      crossGuide: 'マスを押して、ヒントの言葉を入れてください。',
      across: 'ヨコ', down: 'タテ', clueLen: '{n}文字', clueTag: '{n}番 {dir}',
      rotate: '↻ 45度まわす', tgHelp: '一枚だけ手伝う', tgReset: '最初から',
      tgGoal: 'ピースを選んで、盤の空いている所を押してください。',
      memStart: 'スタート', memSpeak: '🔊 読み上げ', memAgain: 'もう一度見る',
      memGuide: '「スタート」でかごが一つずつ増えます。同じ順番で押してください。',
      erase: '消す', ok: '決定'
    },
    zh: {
      modeDaily: '📅 今日练习', modeRank: '🏅 段位挑战',
      tabCross: '填字', tabTangram: '七巧板', tabMath: '算术', tabMemory: '记忆接龙',
      check: '对答案', hint: '看一格', reveal: '全部显示',
      crossGuide: '点击方格，按提示输入词语。',
      across: '横', down: '竖', clueLen: '{n}个字', clueTag: '第{n}题 {dir}',
      rotate: '↻ 旋转45度', tgHelp: '帮一块', tgReset: '重新开始',
      tgGoal: '先点一块，再点棋盘上的空位。',
      memStart: '开始', memSpeak: '🔊 朗读', memAgain: '再看一次',
      memGuide: '按「开始」篮子会逐个增加，请按同样顺序点击。',
      erase: '删除', ok: '确定'
    },
    es: {
      modeDaily: '📅 Ficha de hoy', modeRank: '🏅 Mi desafío de rango',
      tabCross: 'Crucigrama', tabTangram: 'Tangram', tabMath: 'Números', tabMemory: 'Memoria encadenada',
      check: 'Comprobar', hint: 'Ver una', reveal: 'Ver todas',
      crossGuide: 'Toca una casilla y escribe la palabra según la pista.',
      across: 'Horizontal', down: 'Vertical', clueLen: '{n} letras', clueTag: 'N.º {n} {dir}',
      rotate: '↻ Girar 45°', tgHelp: 'Colocar una pieza', tgReset: 'Empezar de nuevo',
      tgGoal: 'Toca una pieza y luego un hueco del tablero.',
      memStart: 'Empezar', memSpeak: '🔊 Leer en voz alta', memAgain: 'Ver otra vez',
      memGuide: 'Al pulsar Empezar la cesta crece de uno en uno. Tócalos en el mismo orden.',
      erase: 'Borrar', ok: 'OK'
    }
  };


  /* ═══ 포인트 지갑 · 사연 마당 · 라디오 퀴즈 (5개 국어) ═══ */
  var POINTS = {
    ko: {"aria": "내 포인트 지갑 열기", "title": "내 포인트 지갑", "close": "닫기", "tabWallet": "🎁 내 포인트", "tabQuiz": "📻 라디오 퀴즈", "balanceLabel": "내 포인트", "guestTitle": "첫 등록 3,000P", "guestLead": "이름과 휴대폰 번호를 넣으면 첫 등록 3,000P와 지금까지 모은 대기 포인트가 한꺼번에 들어갑니다.", "pendingLabel": "대기 포인트 {n}P · 등록하면 합산", "name": "이름", "namePh": "예: 김복순", "phone": "휴대폰 번호", "phonePh": "예: 010-1234-5678", "consent": "혜택·특가 알림(문자) 받는 것에 동의합니다.", "consentNote": "동의한 번호로만 혜택·특가 소식을 보냅니다. 언제든 그만 받으실 수 있습니다.", "register": "등록하고 3,000P 받기", "registering": "등록하고 있어요…", "regDone": "등록 완료! {n}P가 들어왔어요.",
 "regBack": "이미 등록된 번호예요. {name}님 현재 {n}P", "needNamePhone": "이름과 휴대폰 번호를 바르게 적어 주세요.", "needConsent": "혜택·특가 알림 동의에 체크해 주세요.", "hello": "{name}님, 현재 {n}P", "streakFmt": "{n}일 연속 출석 중", "streakNone": "오늘 출석하면 1일째", "bestFmt": "최고 {n}일", "attendBtn": "오늘 출석하고 50P 받기", "attendDone": "✓ 오늘 출석 완료", "attendAlready": "오늘은 이미 출석하셨어요. 내일 또 오시면 이어집니다.", "attendToast": "출석 완료! +50P 적립했어요.", "attendToast7": "7일 연속 출석 보너스! +300P도 적립했어요.", "attendToastGuest": "출석 +50P를 대기 포인트에 담았어요. 등록하면 합산됩니다.", "attendToastGuest7": "7일 연속 출석 보너스 +300P까지 대기 포인트에 담았어요!", "weekTitle": "7일 출석부", "earnTitle": "매일 적립 (하루 최대 250P)", "earn1": "출석 체크 +50P · 7일 연속 +300P", "earn2": "오목 하루 첫 대국 +30P · 승리 시 오목 합계 100P", "earn3": "두뇌 놀이터 오늘 도장 3/3 +100P", "earn4": "따뜻한 사연 올리기 +100P (하루 1회)", "earn5": "라디오 퀴즈 선착순 정답 +500P", "exchangeTitle": "자사몰 혜택 교환", "exchangeLead": "모은 포인트를 한국농수산TV 자사몰(kaftv24.cafe24.com) 혜택으로 바꿔 드립니다.", "item1": "3,000원 할인권", "item1Desc": "자사몰 3만 원 이상 주문 시 3,000원 할인", "item2": "5,000원 할인 + 시식팩", "item2Desc": "자사몰 5만 원 이상 주문 시 5,000원 할인 + ABC주스·제철 사과 시식팩 증정", "item3": "1만 원 상당 무료 증정", "item3Desc": "자사몰 주문 시 아미65 소포장 / 농자재·가공식품 1만 원 상당 무료 증정", "costFmt": "{n}P", "redeem": "교환하기", "needFmt": "{n}P 더 모으면 돼요", "redeemConfirm": "{item} 혜택으로 교환할까요? ({cost}P 차감)", "redeemDone": "교환 접수 완료! 접수번호 {code}", "redeemErr": "지금은 교환이 되지 않았습니다. 잔액을 확인해 주세요.", "insufficient": "포인트가 부족해요. 필요 {need}P · 현재 {have}P", "goRegister": "먼저 위에서 이름·전화번호로 등록해 주세요. (첫 등록 3,000P)", "codeTitle": "교환 접수 번호", "codeHint": "주문 시 자사몰 배송메모에 접수 번호를 적어 주세요. 또는 카카오톡·전화, 자사몰 가입 번호로 매칭해 드립니다.", "mallBtn": "🛒 자사몰 회원가입·쇼핑하러 가기 (kaftv24.cafe24.com)", "historyTitle": "최근 적립·교환 내역", "historyEmpty": "아직 내역이 없습니다.", "redeemListTitle": "내 교환 접수", "syncErr": "잠시 연결이 잘 되지 않았습니다. 잠시 뒤 다시 시도해 주세요.", "reasonWelcome": "첫 등록 웰컴 포인트", "reasonAttend": "출석 체크", "reasonAttend7": "7일 연속 출석 보너스", "reasonOmokPlay": "오목 하루 첫 대국", "reasonOmokWin": "오목 승리", "reasonBrain3": "두뇌 놀이터 3/3", "reasonStory": "따뜻한 사연 올리기", "reasonQuiz": "라디오 퀴즈 정답", "reasonRedeem": "자사몰 혜택 교환", "reasonPending": "등록 전 체험 포인트", "reasonOther": "적립", "toastPtsFmt": "+{n}P 적립!", "omokWinToast": "🎉 오목 승리! +{n}P 적립", "brainToast": "⭐ 오늘 도장 3/3! +100P 적립", "bannerKicker": "🎁 오늘의 출석", "bannerTitle": "오늘 출석하고 50P 받기", "bannerSub": "첫 등록 3,000P · 매일 출석·오목·두뇌 놀이터로 포인트가 쌓입니다", "bannerSubDone": "오늘 출석 완료 · 내 포인트 {n}P", "bannerBtn": "출석하고 50P 받기", "bannerBtnDone": "✓ 출석 완료 · 지갑 열기", "bannerBtnGuestDone": "✓ 출석 완료 (등록하고 3,000P 받기)", "bannerWallet": "내 포인트 보기", "bannerGuestFmt": "대기 포인트 {n}P · 등록하면 3,000P와 함께 들어와요", "bannerMemberFmt": "{name}님 {n}P · 지갑 열기", "sbTitle": "💌 독자 따뜻한 사연 마당", "sbLead": "사연을 올리면 +100P! 가장 많은 ❤️ 따뜻해요를 받은 인기 사연엔 특별 포인트(+3,000P)를 드립니다.", "sbOpen": "✍️ 내 따뜻한 사연 올리기", "sbClose": "접기", "sbNick": "닉네임 (공개)", "sbNickPh": "예: 희망이", "sbPhone": "휴대폰 번호 (비공개 · 포인트 지급·당첨 연락용)", "sbPhonePh": "예: 010-1234-5678", "sbTitleLabel": "제목", "sbTitlePh": "제목 (2~40자)", "sbBodyLabel": "사연", "sbBodyPh": "따뜻한 사연을 적어 주세요 (10~400자)", "sbSubmit": "사연 올리기 (+100P)", "sbSubmitting": "올리는 중…", "sbSortPopular": "❤️ 인기순", "sbSortRecent": "🕒 최신순", "sbLike": "❤️ 따뜻해요", "sbLiked": "❤️ 따뜻해요 (눌렀어요)", "sbEmpty": "아직 올라온 사연이 없습니다. 첫 번째 따뜻한 사연의 주인공이 되어 보세요!", "sbThanks": "사연이 올라갔어요! +100P 지급", "sbThanksNoPts": "사연이 올라갔어요! 포인트 회원으로 등록하면 +100P", "sbBlocked": "광고·욕설·링크가 포함된 사연은 게시할 수 없습니다.", "sbRequired": "닉네임·전화번호·제목(2자 이상)·사연(10자 이상)을 모두 적어 주세요.", "sbPhoneInvalid": "휴대폰 번호를 바르게 적어 주세요.", "sbErr": "사연을 올리지 못했습니다. 잠시 뒤 다시 시도해 주세요.", "sbMore": "사연 더 보기", "sbDisclaimer": "사연은 닉네임만 공개되며, 전화번호는 포인트 지급과 당첨 연락에만 씁니다.", "qTitle": "📻 KAF 라디오 퀴즈 정답 입력", "qLead": "라디오에서 들은 정답을 적고 전화번호를 넣으면, 선착순 10명에게 500P를 바로 드립니다.", "qQuestion": "오늘의 퀴즈", "qAnswer": "정답", "qAnswerPh": "라디오에서 들은 정답을 적어 주세요", "qSubmit": "정답 제출 (+500P)", "qSubmitting": "확인 중…", "qLeft": "남은 자리 {n} / {max}명", "qClosed": "오늘 선착순 10명이 마감되었어요", "qNoQuiz": "지금 열린 라디오 퀴즈가 없습니다. 방송을 듣고 다시 찾아와 주세요.", "qNeedReg": "먼저 아래에서 이름·전화번호로 등록해 주세요. (첫 등록 3,000P + 퀴즈 500P)", "qAnswerRequired": "정답을 적어 주세요.", "qErr": "응모가 되지 않았습니다. 잠시 뒤 다시 시도해 주세요.", "qAlready": "이미 이 퀴즈에 응모하셨습니다.", "qReward": "+{n}P"},
    en: {"aria": "Open my points wallet", "title": "My Points Wallet", "close": "Close", "tabWallet": "🎁 My Points", "tabQuiz": "📻 Radio Quiz", "balanceLabel": "My points", "guestTitle": "3,000P on first sign-up", "guestLead": "Enter your name and phone number to get 3,000P right away, plus all the pending points you have collected so far.", "pendingLabel": "{n}P pending · added when you sign up", "name": "Name", "namePh": "e.g. Kim Bok-soon", "phone": "Mobile phone number", "phonePh": "e.g. 010-1234-5678", "consent": "I agree to receive benefit and special-offer text messages.", "consentNote": "We only send offers to the number you agree to. You can stop any time.", "register": "Sign up and get 3,000P", "registering": "Signing up…", "regDone": "Signed up! {n}P has been added.",
 "regBack": "This number is already registered. {name}, you have {n}P", "needNamePhone": "Please enter your name and phone number correctly.", "needConsent": "Please tick the consent box for benefit messages.", "hello": "{name}, you have {n}P", "streakFmt": "{n}-day attendance streak", "streakNone": "Check in today for day 1", "bestFmt": "Best {n} days", "attendBtn": "Check in today and get 50P", "attendDone": "✓ Checked in today", "attendAlready": "You already checked in today. Come back tomorrow to continue.", "attendToast": "Checked in! +50P added.", "attendToast7": "7-day streak bonus! +300P added too.", "attendToastGuest": "Check-in +50P saved as pending. It will be added when you sign up.", "attendToastGuest7": "7-day bonus +300P is also saved as pending!", "weekTitle": "Last 7 days attendance", "earnTitle": "Earn every day (up to 250P a day)", "earn1": "Daily check-in +50P · 7-day streak +300P", "earn2": "First Gomoku game of the day +30P · on a win, Gomoku totals 100P for the day", "earn3": "Brain Playground all 3 stamps +100P", "earn4": "Share a warm story +100P (once a day)", "earn5": "Radio quiz first 10 correct +500P", "exchangeTitle": "Redeem for KAFTV Mall benefits", "exchangeLead": "Turn your points into benefits at the KAFTV Mall (kaftv24.cafe24.com).", "item1": "3,000 won discount coupon", "item1Desc": "3,000 won off an order of 30,000 won or more", "item2": "5,000 won off + tasting pack", "item2Desc": "5,000 won off an order of 50,000 won or more + ABC juice and seasonal apple tasting pack", "item3": "10,000 won worth free gift", "item3Desc": "With a mall order: Ami65 small pack or farm supplies / processed foods worth 10,000 won", "costFmt": "{n}P", "redeem": "Redeem", "needFmt": "Need {n}P more", "redeemConfirm": "Redeem for “{item}”? ({cost}P will be deducted)", "redeemDone": "Redeem requested! Code {code}", "redeemErr": "Could not redeem right now. Please check your balance.", "insufficient": "Not enough points. Need {need}P · you have {have}P", "goRegister": "Please sign up above with your name and phone number first. (3,000P on first sign-up)", "codeTitle": "Redemption code", "codeHint": "Write this code in the delivery note of your mall order, or match it by KakaoTalk, phone, or your mall sign-up number.", "mallBtn": "🛒 Sign up / shop at KAFTV Mall (kaftv24.cafe24.com)", "historyTitle": "Recent points history", "historyEmpty": "No history yet.", "redeemListTitle": "My redemptions", "syncErr": "Connection failed for a moment. Please try again shortly.", "reasonWelcome": "Welcome points", "reasonAttend": "Daily check-in", "reasonAttend7": "7-day streak bonus", "reasonOmokPlay": "First Gomoku game of the day", "reasonOmokWin": "Gomoku win", "reasonBrain3": "Brain Playground 3/3", "reasonStory": "Warm story posted", "reasonQuiz": "Radio quiz answer", "reasonRedeem": "Mall benefit redeemed", "reasonPending": "Points collected before sign-up", "reasonOther": "Points", "toastPtsFmt": "+{n}P added!", "omokWinToast": "🎉 You won Gomoku! +{n}P added", "brainToast": "⭐ All 3 stamps today! +100P added", "bannerKicker": "🎁 Today’s check-in", "bannerTitle": "Check in today and get 50P", "bannerSub": "3,000P on first sign-up · earn daily with check-in, Gomoku and Brain Playground", "bannerSubDone": "Checked in today · my points {n}P", "bannerBtn": "Check in and get 50P", "bannerBtnDone": "✓ Checked in · open wallet", "bannerBtnGuestDone": "✓ Checked in (sign up for 3,000P)", "bannerWallet": "Open my points", "bannerGuestFmt": "{n}P pending · add 3,000P when you sign up", "bannerMemberFmt": "{name}, {n}P · open wallet", "sbTitle": "💌 Readers’ Warm Story Garden", "sbLead": "Post a story for +100P! The most-loved story (most ❤️) wins a special bonus (+3,000P).", "sbOpen": "✍️ Share my warm story", "sbClose": "Close", "sbNick": "Nickname (public)", "sbNickPh": "e.g. Hope", "sbPhone": "Phone number (private · for points and prizes)", "sbPhonePh": "e.g. 010-1234-5678", "sbTitleLabel": "Title", "sbTitlePh": "Title (2–40 characters)", "sbBodyLabel": "Story", "sbBodyPh": "Write your warm story (10–400 characters)", "sbSubmit": "Post story (+100P)", "sbSubmitting": "Posting…", "sbSortPopular": "❤️ Popular", "sbSortRecent": "🕒 Newest", "sbLike": "❤️ Warm heart", "sbLiked": "❤️ Warm heart (liked)", "sbEmpty": "No stories yet. Be the first to share a warm story!", "sbThanks": "Your story is posted! +100P added", "sbThanksNoPts": "Your story is posted! Sign up as a points member for +100P", "sbBlocked": "Stories with ads, abusive words or links cannot be posted.", "sbRequired": "Please fill in nickname, phone, title (2+) and story (10+).", "sbPhoneInvalid": "Please enter a valid mobile phone number.", "sbErr": "Could not post the story. Please try again shortly.", "sbMore": "More stories", "sbDisclaimer": "Only your nickname is shown. Your phone number is used only for points and prizes.", "qTitle": "📻 KAF Radio Quiz — enter your answer", "qLead": "Type the answer you heard on the radio and your phone number. The first 10 correct answers get 500P instantly.", "qQuestion": "Today’s quiz", "qAnswer": "Answer", "qAnswerPh": "Type the answer you heard on the radio", "qSubmit": "Submit answer (+500P)", "qSubmitting": "Checking…", "qLeft": "{n} of {max} spots left", "qClosed": "All 10 spots for today are taken", "qNoQuiz": "No radio quiz is open right now. Listen and come back again.", "qNeedReg": "Please sign up below with name and phone first. (3,000P welcome + 500P quiz)", "qAnswerRequired": "Please enter your answer.", "qErr": "Could not submit. Please try again shortly.", "qAlready": "You have already entered this quiz.", "qReward": "+{n}P"},
    ja: {"aria": "ポイント財布を開く", "title": "私のポイント財布", "close": "閉じる", "tabWallet": "🎁 私のポイント", "tabQuiz": "📻 ラジオクイズ", "balanceLabel": "保有ポイント", "guestTitle": "初回登録で3,000P", "guestLead": "お名前と携帯電話番号を入れると、初回登録の3,000Pと今まで貯まった保留ポイントがまとめて入ります。", "pendingLabel": "保留ポイント {n}P · 登録で合算", "name": "お名前", "namePh": "例：キム・ボクスン", "phone": "携帯電話番号", "phonePh": "例：010-1234-5678", "consent": "特典・お得情報のSMS通知を受け取ることに同意します。", "consentNote": "同意された番号にだけ特典・お得情報をお送りします。いつでも止められます。", "register": "登録して3,000Pもらう", "registering": "登録中…", "regDone": "登録完了！{n}Pが入りました。",
 "regBack": "すでに登録済みの番号です。{name}さん、現在 {n}P", "needNamePhone": "お名前と携帯電話番号を正しく入れてください。", "needConsent": "特典通知の同意にチェックしてください。", "hello": "{name}さん、現在 {n}P", "streakFmt": "{n}日連続出席中", "streakNone": "今日出席すると1日目", "bestFmt": "最高 {n}日", "attendBtn": "今日出席して50Pもらう", "attendDone": "✓ 今日の出席完了", "attendAlready": "今日はもう出席しました。明日またお越しください。", "attendToast": "出席完了！+50Pを積み立てました。", "attendToast7": "7日連続出席ボーナス！+300Pも積み立てました。", "attendToastGuest": "出席+50Pを保留ポイントに入れました。登録すると合算されます。", "attendToastGuest7": "7日連続ボーナス+300Pも保留ポイントに入れました！", "weekTitle": "7日間の出席表", "earnTitle": "毎日貯まる（1日最大250P）", "earn1": "出席チェック +50P · 7日連続 +300P", "earn2": "五目並べ その日の初対局 +30P · 勝利でその日の五目は合計100P", "earn3": "脳トレ広場 今日のスタンプ3/3 +100P", "earn4": "あたたかいお話を投稿 +100P（1日1回）", "earn5": "ラジオクイズ 先着正解 +500P", "exchangeTitle": "自社モール特典に交換", "exchangeLead": "貯まったポイントを韓国農水産TV自社モール（kaftv24.cafe24.com）の特典に替えます。", "item1": "3,000ウォン割引券", "item1Desc": "自社モールで3万ウォン以上のお買い上げで3,000ウォン割引", "item2": "5,000ウォン割引＋試食パック", "item2Desc": "自社モールで5万ウォン以上のお買い上げで5,000ウォン割引＋ABCジュース・旬のりんご試食パック贈呈", "item3": "1万ウォン相当の無料贈呈", "item3Desc": "自社モール注文時、アミ65小分けパック／農資材・加工食品1万ウォン相当を無料贈呈", "costFmt": "{n}P", "redeem": "交換する", "needFmt": "あと{n}Pで交換できます", "redeemConfirm": "「{item}」に交換しますか？（{cost}P差し引き）", "redeemDone": "交換受付完了！受付番号 {code}", "redeemErr": "今は交換できませんでした。残高を確認してください。", "insufficient": "ポイントが足りません。必要 {need}P · 現在 {have}P", "goRegister": "先に上でお名前・電話番号を登録してください。（初回登録3,000P）", "codeTitle": "交換受付番号", "codeHint": "注文時に自社モールの配送メモへ受付番号を書いてください。またはカカオトーク・電話、モール登録番号で照合します。", "mallBtn": "🛒 自社モール会員登録・買い物へ (kaftv24.cafe24.com)", "historyTitle": "最近の積立・交換履歴", "historyEmpty": "まだ履歴がありません。", "redeemListTitle": "私の交換受付", "syncErr": "しばらく接続ができませんでした。少し後でまたお試しください。", "reasonWelcome": "初回登録ウェルカムポイント", "reasonAttend": "出席チェック", "reasonAttend7": "7日連続出席ボーナス", "reasonOmokPlay": "五目並べ その日の初対局", "reasonOmokWin": "五目並べ 勝利", "reasonBrain3": "脳トレ広場 3/3", "reasonStory": "あたたかいお話の投稿", "reasonQuiz": "ラジオクイズ正解", "reasonRedeem": "自社モール特典交換", "reasonPending": "登録前の体験ポイント", "reasonOther": "ポイント", "toastPtsFmt": "+{n}P 積立！", "omokWinToast": "🎉 五目並べ勝利！+{n}P積立", "brainToast": "⭐ 今日のスタンプ3/3！+100P積立", "bannerKicker": "🎁 今日の出席", "bannerTitle": "今日出席して50Pもらう", "bannerSub": "初回登録3,000P · 毎日出席・五目並べ・脳トレでポイントが貯まります", "bannerSubDone": "今日の出席完了 · 私のポイント {n}P", "bannerBtn": "出席して50Pもらう", "bannerBtnDone": "✓ 出席完了 · 財布を開く", "bannerBtnGuestDone": "✓ 出席完了（登録して3,000P）", "bannerWallet": "私のポイントを見る", "bannerGuestFmt": "保留ポイント {n}P · 登録すると3,000Pと一緒に入ります", "bannerMemberFmt": "{name}さん {n}P · 財布を開く", "sbTitle": "💌 読者のあたたかいお話広場", "sbLead": "お話を投稿すると+100P！最も多くの❤️をもらった人気のお話には特別ポイント（+3,000P）を差し上げます。", "sbOpen": "✍️ 私のあたたかいお話を投稿", "sbClose": "閉じる", "sbNick": "ニックネーム（公開）", "sbNickPh": "例：希望", "sbPhone": "携帯電話番号（非公開 · ポイント付与・当選連絡用）", "sbPhonePh": "例：010-1234-5678", "sbTitleLabel": "題名", "sbTitlePh": "題名（2〜40字）", "sbBodyLabel": "お話", "sbBodyPh": "あたたかいお話を書いてください（10〜400字）", "sbSubmit": "お話を投稿（+100P）", "sbSubmitting": "投稿中…", "sbSortPopular": "❤️ 人気順", "sbSortRecent": "🕒 新着順", "sbLike": "❤️ あたたかい", "sbLiked": "❤️ あたたかい（済）", "sbEmpty": "まだ投稿がありません。最初のあたたかいお話の主人公になりませんか？", "sbThanks": "お話を投稿しました！+100P付与", "sbThanksNoPts": "お話を投稿しました！ポイント会員になると+100P", "sbBlocked": "広告・暴言・リンクを含むお話は掲載できません。", "sbRequired": "ニックネーム・電話番号・題名（2字以上）・お話（10字以上）をすべて入れてください。", "sbPhoneInvalid": "携帯電話番号を正しく入れてください。", "sbErr": "投稿できませんでした。少し後でまたお試しください。", "sbMore": "もっと見る", "sbDisclaimer": "公開されるのはニックネームだけです。電話番号はポイント付与と当選連絡にのみ使います。", "qTitle": "📻 KAFラジオクイズ 正解の入力", "qLead": "ラジオで聞いた正解を書いて電話番号を入れると、先着10名に500Pをすぐ差し上げます。", "qQuestion": "今日のクイズ", "qAnswer": "正解", "qAnswerPh": "ラジオで聞いた正解を書いてください", "qSubmit": "正解を送信（+500P）", "qSubmitting": "確認中…", "qLeft": "残り {n} / {max}名", "qClosed": "今日の先着10名は締め切りました", "qNoQuiz": "今開いているラジオクイズはありません。放送を聞いてまたお越しください。", "qNeedReg": "先に下でお名前・電話番号を登録してください。（初回3,000P＋クイズ500P）", "qAnswerRequired": "正解を入れてください。", "qErr": "応募できませんでした。少し後でまたお試しください。", "qAlready": "すでにこのクイズに応募しました。", "qReward": "+{n}P"},
    zh: {"aria": "打开我的积分钱包", "title": "我的积分钱包", "close": "关闭", "tabWallet": "🎁 我的积分", "tabQuiz": "📻 广播问答", "balanceLabel": "我的积分", "guestTitle": "首次注册送3,000P", "guestLead": "填写姓名和手机号码，首次注册的3,000P与之前积攒的待发积分会一起到账。", "pendingLabel": "待发积分 {n}P · 注册后合并", "name": "姓名", "namePh": "例：金福顺", "phone": "手机号码", "phonePh": "例：010-1234-5678", "consent": "我同意接收福利·特价短信通知。", "consentNote": "只向同意的号码发送福利·特价消息，随时可以停止接收。", "register": "注册领取3,000P", "registering": "正在注册…", "regDone": "注册完成！已到账 {n}P。",
 "regBack": "该号码已注册。{name}，当前 {n}P", "needNamePhone": "请正确填写姓名和手机号码。", "needConsent": "请勾选福利·特价通知同意。", "hello": "{name}，当前 {n}P", "streakFmt": "连续签到 {n} 天", "streakNone": "今天签到就是第1天", "bestFmt": "最高 {n} 天", "attendBtn": "今天签到领50P", "attendDone": "✓ 今日已签到", "attendAlready": "今天已经签到过了。明天再来继续。", "attendToast": "签到成功！已加 +50P。", "attendToast7": "连续7天签到奖励！已加 +300P。", "attendToastGuest": "签到 +50P 已存入待发积分，注册后合并到账。", "attendToastGuest7": "连续7天奖励 +300P 也已存入待发积分！", "weekTitle": "7天签到表", "earnTitle": "每日积分（每天最高250P）", "earn1": "签到 +50P · 连续7天 +300P", "earn2": "五子棋每日首局 +30P · 获胜时当日五子棋共100P", "earn3": "脑力乐园今日印章3/3 +100P", "earn4": "分享温暖故事 +100P（每天1次）", "earn5": "广播问答前10名答对 +500P", "exchangeTitle": "兑换自营商城福利", "exchangeLead": "可把积分兑换为韩国农水产TV自营商城（kaftv24.cafe24.com）的福利。", "item1": "3,000韩元优惠券", "item1Desc": "自营商城满3万韩元订单减3,000韩元", "item2": "减5,000韩元 + 试吃装", "item2Desc": "自营商城满5万韩元订单减5,000韩元 + 赠送ABC果汁·应季苹果试吃装", "item3": "价值1万韩元免费赠品", "item3Desc": "自营商城下单赠送 阿米65小包装 / 农资·加工食品 价值1万韩元", "costFmt": "{n}P", "redeem": "兑换", "needFmt": "再攒 {n}P 即可兑换", "redeemConfirm": "确定兑换「{item}」吗？（扣减 {cost}P）", "redeemDone": "兑换受理完成！受理编号 {code}", "redeemErr": "暂时无法兑换，请确认余额。", "insufficient": "积分不足。需要 {need}P · 现有 {have}P", "goRegister": "请先在上方填写姓名·电话号码注册。（首次注册3,000P）", "codeTitle": "兑换受理编号", "codeHint": "下单时请在自营商城配送备注里写上受理编号；或用KakaoTalk·电话、商城注册号码进行匹配。", "mallBtn": "🛒 去自营商城注册·购物 (kaftv24.cafe24.com)", "historyTitle": "最近积分·兑换记录", "historyEmpty": "暂无记录。", "redeemListTitle": "我的兑换受理", "syncErr": "连接暂时不通，请稍后再试。", "reasonWelcome": "首次注册欢迎积分", "reasonAttend": "每日签到", "reasonAttend7": "连续7天签到奖励", "reasonOmokPlay": "五子棋每日首局", "reasonOmokWin": "五子棋获胜", "reasonBrain3": "脑力乐园3/3", "reasonStory": "分享温暖故事", "reasonQuiz": "广播问答答对", "reasonRedeem": "自营商城福利兑换", "reasonPending": "注册前体验积分", "reasonOther": "积分", "toastPtsFmt": "+{n}P 已到账！", "omokWinToast": "🎉 五子棋获胜！+{n}P 已到账", "brainToast": "⭐ 今日印章3/3！+100P 已到账", "bannerKicker": "🎁 今日签到", "bannerTitle": "今天签到领50P", "bannerSub": "首次注册3,000P · 每日签到、五子棋、脑力乐园都能攒积分", "bannerSubDone": "今日已签到 · 我的积分 {n}P", "bannerBtn": "签到领50P", "bannerBtnDone": "✓ 已签到 · 打开钱包", "bannerBtnGuestDone": "✓ 已签到（注册领3,000P）", "bannerWallet": "查看我的积分", "bannerGuestFmt": "待发积分 {n}P · 注册后与3,000P一起到账", "bannerMemberFmt": "{name}，{n}P · 打开钱包", "sbTitle": "💌 读者温暖故事广场", "sbLead": "发布故事 +100P！获得最多 ❤️ 的人气故事将获特别积分（+3,000P）。", "sbOpen": "✍️ 发布我的温暖故事", "sbClose": "收起", "sbNick": "昵称（公开）", "sbNickPh": "例：希望", "sbPhone": "手机号码（非公开 · 积分发放·中奖联系用）", "sbPhonePh": "例：010-1234-5678", "sbTitleLabel": "标题", "sbTitlePh": "标题（2~40字）", "sbBodyLabel": "故事", "sbBodyPh": "写下温暖的故事（10~400字）", "sbSubmit": "发布故事（+100P）", "sbSubmitting": "发布中…", "sbSortPopular": "❤️ 人气排序", "sbSortRecent": "🕒 最新排序", "sbLike": "❤️ 温暖", "sbLiked": "❤️ 温暖（已点）", "sbEmpty": "还没有故事。快来成为第一位温暖故事的作者吧！", "sbThanks": "故事已发布！+100P 已发放", "sbThanksNoPts": "故事已发布！注册积分会员可获 +100P", "sbBlocked": "含广告·辱骂·链接的故事不能发布。", "sbRequired": "请填写昵称、手机号码、标题（2字以上）、故事（10字以上）。", "sbPhoneInvalid": "请填写正确的手机号码。", "sbErr": "故事发布失败，请稍后再试。", "sbMore": "查看更多故事", "sbDisclaimer": "只公开昵称，手机号码仅用于积分发放和中奖联系。", "qTitle": "📻 KAF 广播问答 输入答案", "qLead": "写下广播里听到的答案并输入手机号码，前10名答对者立即获得500P。", "qQuestion": "今日问答", "qAnswer": "答案", "qAnswerPh": "请输入广播里听到的答案", "qSubmit": "提交答案（+500P）", "qSubmitting": "确认中…", "qLeft": "剩余 {n} / {max} 名", "qClosed": "今日前10名已满", "qNoQuiz": "现在没有开放的广播问答，请听完广播再来。", "qNeedReg": "请先在下方填写姓名·电话号码注册。（首次3,000P + 问答500P）", "qAnswerRequired": "请输入答案。", "qErr": "未能提交，请稍后再试。", "qAlready": "您已经参加过这次问答了。", "qReward": "+{n}P"},
    es: {"aria": "Abrir mi billetera de puntos", "title": "Mi billetera de puntos", "close": "Cerrar", "tabWallet": "🎁 Mis puntos", "tabQuiz": "📻 Concurso de radio", "balanceLabel": "Mis puntos", "guestTitle": "3.000P en tu primer registro", "guestLead": "Escribe tu nombre y número de teléfono y recibirás 3.000P al instante, más todos los puntos pendientes que hayas reunido.", "pendingLabel": "{n}P pendientes · se suman al registrarte", "name": "Nombre", "namePh": "Ej.: Kim Bok-sun", "phone": "Número de móvil", "phonePh": "Ej.: 010-1234-5678", "consent": "Acepto recibir mensajes de beneficios y ofertas especiales.", "consentNote": "Solo enviamos ofertas al número que aceptes. Puedes darte de baja cuando quieras.", "register": "Registrarme y recibir 3.000P", "registering": "Registrando…", "regDone": "¡Registro completado! Se han añadido {n}P.",
 "regBack": "Este número ya está registrado. {name}, tienes {n}P", "needNamePhone": "Escribe correctamente tu nombre y número de teléfono.", "needConsent": "Marca la casilla de aceptación de mensajes de beneficios.", "hello": "{name}, tienes {n}P", "streakFmt": "Racha de {n} días", "streakNone": "Asiste hoy para el día 1", "bestFmt": "Mejor: {n} días", "attendBtn": "Asistir hoy y recibir 50P", "attendDone": "✓ Asistencia de hoy registrada", "attendAlready": "Ya has asistido hoy. Vuelve mañana para continuar.", "attendToast": "¡Asistencia registrada! +50P añadidos.", "attendToast7": "¡Bono de racha de 7 días! +300P añadidos también.", "attendToastGuest": "Asistencia +50P guardada como pendiente. Se sumará al registrarte.", "attendToastGuest7": "¡El bono de 7 días +300P también se guardó como pendiente!", "weekTitle": "Asistencia de los últimos 7 días", "earnTitle": "Gana cada día (hasta 250P al día)", "earn1": "Asistencia diaria +50P · racha de 7 días +300P", "earn2": "Primera partida de gomoku del día +30P · con victoria, gomoku suma 100P al día", "earn3": "Los 3 sellos del Gimnasio Mental +100P", "earn4": "Compartir una historia cálida +100P (1 vez al día)", "earn5": "Concurso de radio: 10 primeros aciertos +500P", "exchangeTitle": "Canjear por ventajas de la tienda KAFTV", "exchangeLead": "Cambia tus puntos por ventajas en la tienda de KAFTV (kaftv24.cafe24.com).", "item1": "Cupón de 3.000 wones", "item1Desc": "3.000 wones de descuento en pedidos de 30.000 wones o más", "item2": "5.000 wones menos + pack de degustación", "item2Desc": "5.000 wones de descuento en pedidos de 50.000 wones o más + pack de zumo ABC y manzanas de temporada", "item3": "Regalo por valor de 10.000 wones", "item3Desc": "Con tu pedido: pack pequeño Ami65 o productos agrícolas/alimentarios por valor de 10.000 wones", "costFmt": "{n}P", "redeem": "Canjear", "needFmt": "Te faltan {n}P", "redeemConfirm": "¿Canjear por «{item}»? (se descontarán {cost}P)", "redeemDone": "¡Solicitud de canje recibida! Código {code}", "redeemErr": "No se pudo canjear ahora. Revisa tu saldo.", "insufficient": "No hay puntos suficientes. Necesitas {need}P · tienes {have}P", "goRegister": "Regístrate arriba con tu nombre y teléfono primero. (3.000P al registrarte)", "codeTitle": "Código de canje", "codeHint": "Anota este código en la nota de entrega de tu pedido, o vincúlalo por KakaoTalk, teléfono o tu número registrado en la tienda.", "mallBtn": "🛒 Registrarse / comprar en la tienda KAFTV (kaftv24.cafe24.com)", "historyTitle": "Historial reciente de puntos", "historyEmpty": "Aún no hay movimientos.", "redeemListTitle": "Mis canjes", "syncErr": "La conexión falló un momento. Inténtalo de nuevo en un rato.", "reasonWelcome": "Puntos de bienvenida", "reasonAttend": "Asistencia diaria", "reasonAttend7": "Bono de racha de 7 días", "reasonOmokPlay": "Primera partida de gomoku del día", "reasonOmokWin": "Victoria en gomoku", "reasonBrain3": "Gimnasio Mental 3/3", "reasonStory": "Historia cálida publicada", "reasonQuiz": "Acierto del concurso de radio", "reasonRedeem": "Canje en la tienda", "reasonPending": "Puntos reunidos antes de registrarse", "reasonOther": "Puntos", "toastPtsFmt": "¡+{n}P añadidos!", "omokWinToast": "🎉 ¡Ganaste al gomoku! +{n}P añadidos", "brainToast": "⭐ ¡Los 3 sellos de hoy! +100P añadidos", "bannerKicker": "🎁 Asistencia de hoy", "bannerTitle": "Asiste hoy y recibe 50P", "bannerSub": "3.000P al registrarte · gana cada día con asistencia, gomoku y Gimnasio Mental", "bannerSubDone": "Asistencia de hoy ✓ · mis puntos {n}P", "bannerBtn": "Asistir y recibir 50P", "bannerBtnDone": "✓ Asistencia hecha · abrir billetera", "bannerBtnGuestDone": "✓ Asistencia hecha (regístrate por 3.000P)", "bannerWallet": "Ver mis puntos", "bannerGuestFmt": "{n}P pendientes · se añaden 3.000P al registrarte", "bannerMemberFmt": "{name}, {n}P · abrir billetera", "sbTitle": "💌 Jardín de historias cálidas de lectores", "sbLead": "¡Publica una historia y gana +100P! La historia más querida (más ❤️) recibe un bono especial (+3.000P).", "sbOpen": "✍️ Publicar mi historia cálida", "sbClose": "Cerrar", "sbNick": "Apodo (público)", "sbNickPh": "Ej.: Esperanza", "sbPhone": "Teléfono (privado · para puntos y premios)", "sbPhonePh": "Ej.: 010-1234-5678", "sbTitleLabel": "Título", "sbTitlePh": "Título (2–40 caracteres)", "sbBodyLabel": "Historia", "sbBodyPh": "Escribe tu historia cálida (10–400 caracteres)", "sbSubmit": "Publicar historia (+100P)", "sbSubmitting": "Publicando…", "sbSortPopular": "❤️ Populares", "sbSortRecent": "🕒 Recientes", "sbLike": "❤️ Me enternece", "sbLiked": "❤️ Me enternece (hecho)", "sbEmpty": "Aún no hay historias. ¡Sé la primera persona en compartir una historia cálida!", "sbThanks": "¡Historia publicada! +100P añadidos", "sbThanksNoPts": "¡Historia publicada! Regístrate como miembro de puntos y recibe +100P", "sbBlocked": "No se pueden publicar historias con anuncios, insultos o enlaces.", "sbRequired": "Completa apodo, teléfono, título (2+) e historia (10+).", "sbPhoneInvalid": "Escribe un número de móvil válido.", "sbErr": "No se pudo publicar la historia. Inténtalo de nuevo en un rato.", "sbMore": "Más historias", "sbDisclaimer": "Solo se muestra tu apodo. El teléfono se usa únicamente para los puntos y los premios.", "qTitle": "📻 Concurso de KAF Radio: escribe tu respuesta", "qLead": "Escribe la respuesta que oíste en la radio y tu teléfono. Los 10 primeros aciertos reciben 500P al instante.", "qQuestion": "Concurso de hoy", "qAnswer": "Respuesta", "qAnswerPh": "Escribe la respuesta que oíste en la radio", "qSubmit": "Enviar respuesta (+500P)", "qSubmitting": "Comprobando…", "qLeft": "Quedan {n} de {max} plazas", "qClosed": "Las 10 plazas de hoy ya están ocupadas", "qNoQuiz": "No hay ningún concurso abierto ahora. Escucha y vuelve más tarde.", "qNeedReg": "Regístrate abajo con nombre y teléfono primero. (3.000P + 500P del concurso)", "qAnswerRequired": "Escribe tu respuesta.", "qErr": "No se pudo enviar. Inténtalo de nuevo en un rato.", "qAlready": "Ya participaste en este concurso.", "qReward": "+{n}P"}
  };

  function has(lang) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === lang) return true; return false; }

  return { LANGS: LANGS, UI: UI, SECTIONS: SECTIONS, OMOK: OMOK, BRAIN: BRAIN, POINTS: POINTS, has: has };
})();
