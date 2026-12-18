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
      ko: { kicker: '소식', title: '오늘의 소식 — 챙길 것 세 가지', sub: '나라 방침·혜택·지자체 소식과 따뜻한 이야기' },
      en: { kicker: 'News', title: 'Today’s Three Things to Check', sub: 'Government benefits, local notices and warm stories' },
      ja: { kicker: 'お知らせ', title: '今日の知っておきたい三つ', sub: '国の制度・自治体の支援と心温まる話' },
      zh: { kicker: '消息', title: '今天要留意的三件事', sub: '国家政策·地方福利与暖心故事' },
      es: { kicker: 'Noticias', title: 'Tres cosas que conviene saber hoy', sub: 'Ayudas del Estado, avisos locales e historias cálidas' }
    },
    kculture: {
      ko: { kicker: 'K-컬처', title: '🇰🇷 K-컬처 & K-힐링', sub: '한국 문화 · K-의료·한의학 · 시니어 건강·피부 · 힐링 코스 · 글로벌 문의' },
      en: { kicker: 'K-Culture', title: '🇰🇷 K-Culture & K-Healing', sub: 'Korean culture · K-medicine · senior health · healing routes · global inquiry' },
      ja: { kicker: 'K-カルチャー', title: '🇰🇷 K-カルチャー＆K-ヒーリング', sub: '韓国文化 · K医療・韓方 · シニアの健康 · 癒しコース · 海外からのお問い合わせ' },
      zh: { kicker: 'K文化', title: '🇰🇷 K文化 & K疗愈', sub: '韩国文化 · K医疗·韩方 · 长者健康 · 疗愈路线 · 海外咨询' },
      es: { kicker: 'K-Cultura', title: '🇰🇷 K-Cultura y K-Sanación', sub: 'Cultura coreana · K-medicina · salud sénior · rutas de descanso · consultas' }
    },
    comic: {
      ko: { kicker: '만화', title: '추억의 4컷 만화', sub: '사진 한 장 · 오늘 아침 우리 집 이야기' },
      en: { kicker: 'Comic', title: 'A Four-Panel Memory', sub: 'One photo · this morning’s story at home' },
      ja: { kicker: 'まんが', title: '思い出の4コマまんが', sub: '写真一枚 · 今朝のわが家の話' },
      zh: { kicker: '漫画', title: '回忆四格漫画', sub: '一张照片 · 今早我家的故事' },
      es: { kicker: 'Cómic', title: 'Cómic de cuatro viñetas', sub: 'Una foto · la historia de esta mañana' }
    },
    art: {
      ko: { kicker: '명화', title: '오늘의 명화 큐레이터', sub: '매일 한 점 · 큐레이터의 삼 분 감상' },
      en: { kicker: 'Masterpiece', title: 'Today’s Masterpiece', sub: 'One painting a day · a curator’s three minutes' },
      ja: { kicker: '名画', title: '今日の名画キュレーター', sub: '毎日一点 · キュレーターの3分鑑賞' },
      zh: { kicker: '名画', title: '今日名画讲解', sub: '每天一幅 · 讲解员的三分钟' },
      es: { kicker: 'Pintura', title: 'El cuadro del día', sub: 'Una obra al día · tres minutos del curador' }
    },
    flower: {
      ko: { kicker: '꽃꽂이', title: '오늘의 꽃꽂이', sub: '이번 계절 꽃 네 가지 · 네 단계면 끝' },
      en: { kicker: 'Flowers', title: 'Today’s Flower Arrangement', sub: 'Four flowers of the season · four steps' },
      ja: { kicker: '生け花', title: '今日のフラワーアレンジ', sub: '季節の花四種 · 四つの手順で完成' },
      zh: { kicker: '插花', title: '今日插花', sub: '当季花四种 · 四步完成' },
      es: { kicker: 'Flores', title: 'Arreglo floral del día', sub: 'Cuatro flores de temporada · cuatro pasos' }
    },
    exercise: {
      ko: { kicker: '운동', title: '요일별 맞춤 운동', sub: '요일마다 다른 부위 · 30초씩 세 동작' },
      en: { kicker: 'Exercise', title: 'Exercise for the Day', sub: 'A different part each day · three 30-second moves' },
      ja: { kicker: '運動', title: '今日の運動', sub: '曜日ごとに違う部位 · 30秒ずつ三つ' },
      zh: { kicker: '运动', title: '今日运动', sub: '每天不同部位 · 三个30秒动作' },
      es: { kicker: 'Ejercicio', title: 'Ejercicio del día', sub: 'Una zona distinta cada día · tres movimientos de 30 s' }
    },
    learn: {
      ko: { kicker: '배움', title: '배워보세요', sub: '동백꽃 따라 그리기 · 오늘의 고전 영어 명대사 · 4개국어 한 마디' },
      en: { kicker: 'Learn', title: 'Let’s Learn', sub: 'Draw a camellia · a classic English line · a phrase in four languages' },
      ja: { kicker: '学び', title: '学んでみましょう', sub: '椿の描き方 · 今日の英語の名句 · 四か国語のひとこと' },
      zh: { kicker: '学习', title: '一起来学', sub: '画山茶花 · 今日英语名句 · 四种语言一句话' },
      es: { kicker: 'Aprender', title: 'Vamos a aprender', sub: 'Dibuja una camelia · una frase clásica · una frase en cuatro idiomas' }
    },
    slang: {
      ko: { kicker: '세대이해', title: '젊은 세대 이해하기', sub: '요즘 노는 법·유행 + 오늘의 신조어' },
      en: { kicker: 'Generations', title: 'Understanding the Young', sub: 'How young people play now + today’s new slang' },
      ja: { kicker: '世代', title: '若い世代を知る', sub: '最近の遊び方·流行＋今日の新語' },
      zh: { kicker: '世代', title: '了解年轻人', sub: '现在怎么玩·流行＋今日新词' },
      es: { kicker: 'Generaciones', title: 'Entender a los jóvenes', sub: 'Cómo se divierten hoy + jerga del día' }
    },
    listen: {
      ko: { kicker: '책', title: '귀로 듣는 책 · 오늘의 시', sub: '윤동주 「서시」 · 옛이야기 「콩쥐팥쥐」' },
      en: { kicker: 'Books', title: 'Books for the Ear · Today’s Poem', sub: 'Yun Dong-ju, “Prologue” · the old tale “Kongjwi and Patjwi”' },
      ja: { kicker: '本', title: '耳で読む本 · 今日の詩', sub: '尹東柱「序詩」 · 昔話「コンジとパッチ」' },
      zh: { kicker: '听书', title: '用耳朵读书 · 今日之诗', sub: '尹东柱《序诗》 · 老故事《豆女与饼女》' },
      es: { kicker: 'Libros', title: 'Libros para el oído · poema del día', sub: 'Yun Dong-ju, «Preludio» · el cuento «Kongjwi y Patjwi»' }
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
      rotate: '↻ Girar 45°', tgHelp: 'Colocar una pieza', tgReset: 'Empezar de nuevo',
      tgGoal: 'Toca una pieza y luego un hueco del tablero.',
      memStart: 'Empezar', memSpeak: '🔊 Leer en voz alta', memAgain: 'Ver otra vez',
      memGuide: 'Al pulsar Empezar la cesta crece de uno en uno. Tócalos en el mismo orden.',
      erase: 'Borrar', ok: 'OK'
    }
  };

  function has(lang) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === lang) return true; return false; }

  return { LANGS: LANGS, UI: UI, SECTIONS: SECTIONS, OMOK: OMOK, BRAIN: BRAIN, has: has };
})();
