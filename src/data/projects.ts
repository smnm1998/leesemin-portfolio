export type PipelineStage = {
  label: string;
  detail?: string;
};

export type MediaItem =
  | { type: 'image'; src: string; width?: number; height?: number }
  | {
      type: 'video';
      src: string;
      width?: number;
      height?: number;
      /**
       * 첫 프레임 이미지. iOS Safari는 한 번도 재생하지 않은 video의 프레임을
       * 그리지 않아, 이게 없으면 자동재생하지 않는 갤러리 썸네일이 빈 칸이 된다.
       */
      poster?: string;
    };

export type Project = {
  slug: string;
  name: string;
  context: string;
  period: string;
  description: string;
  tech: string[];
  github: string;
  live: string;
  media: MediaItem[];
  /**
   * 임베드할 상세 아키텍처 다이어그램. 가로로 넓어 데스크톱에서만 인라인으로 보여준다.
   * width/height는 SVG viewBox 크기로, 종횡비를 맞추는 데 쓴다.
   */
  architectureDiagram?: { src: string; width: number; height: number };
  /** 좁은 화면용 아키텍처 요약. architectureDiagram과 함께 두면 화면 폭에 따라 갈아끼운다. */
  pipeline?: {
    stages: PipelineStage[];
    outputs: PipelineStage[];
  };
  sections?: {
    title: string;
    content: string;
    note?: string;
    evidence?: { label: string; url: string }[];
    timingChart?: { label: string; segments: { label: string; seconds: number }[] }[];
    comparisonChart?: { label: string; before: number; after: number; unit?: string }[];
  }[];
};

export const projects: Project[] = [
  {
    slug: 'fitfoyo',
    name: 'FitFoyo',
    context: '2025 Co-Ed 캡스톤 디자인 장려상 수상작 기반 · 개인 리메이크',
    period: '2026.05 — 2026.11',
    description:
      '식단과 운동을 자연어로 입력하면 AI(OpenAI)가 항목을 분류하고 정산해 기록하고, 달력에서 하루를 한눈에 보여주는 헬스케어 캘린더입니다. AI 출력을 그대로 믿지 않고 식약처 공공 영양성분 데이터로 보정하는 신뢰성에 집중했으며, 기획부터 설계, 개발, 배포, 운영까지 단독으로 진행했습니다.',
    tech: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'TailwindCSS 4',
      'Zustand',
      'React Hook Form',
      'Zod',
      'NestJS 11',
      'Prisma 6',
      'PostgreSQL (Neon)',
      'OpenAI API',
      'Turborepo',
      'Vercel',
      'Railway',
    ],
    github: 'https://github.com/smnm1998/fit-fo-yo',
    live: 'https://fitfoyo.vercel.app',
    media: [
      {
        type: 'video',
        src: '/projects/fitfoyo/calendar.mp4',
        poster: '/projects/fitfoyo/calendar-poster.jpg',
      },
      {
        type: 'video',
        src: '/projects/fitfoyo/ai-chat.mp4',
        poster: '/projects/fitfoyo/ai-chat-poster.jpg',
      },
      {
        type: 'video',
        src: '/projects/fitfoyo/calorie.mp4',
        poster: '/projects/fitfoyo/calorie-poster.jpg',
      },
    ],
    architectureDiagram: {
      src: '/projects/fitfoyo/architecture.html',
      width: 1210,
      height: 654,
    },
    pipeline: {
      stages: [
        { label: '사용자 자연어', detail: '"닭가슴살 먹고 30분 뛰었어"' },
        { label: 'Function Calling (pass 1)', detail: 'tool 호출로 기록 작업 결정' },
        { label: '서버 CRUD · 칼로리 재계산', detail: '식단·운동 레코드 반영' },
        { label: 'GPT (pass 2)', detail: 'json 자연어 응답 · 추천 생성' },
      ],
      outputs: [
        { label: '식단 · 운동 레코드', detail: 'DB 근거 칼로리' },
        { label: '맞춤 추천', detail: '1인칭 코칭' },
      ],
    },
    sections: [
      {
        title: 'Introduce',
        content:
          '식단과 운동을 자연어로 입력하면 AI가 항목을 분류하고 정산해 기록하고, 달력에서 하루를 한눈에 보여주는 헬스케어 캘린더입니다. 모놀리식 레거시를 TurboRepo 모노레포와 BFF 패턴으로 재설계했고, AI 출력의 신뢰성과 비용, 보안까지 단독으로 다뤘습니다.',
      },
      {
        title: 'AI가 잘못 계산한 칼로리를 실제 데이터로 바로잡기',
        content:
          'LLM이 칼로리를 직접 계산해 불닭볶음면 2봉을 4,000kcal(실제의 약 3.8배)로 기록하던 문제를 발견했습니다. LLM은 음식명과 양만 뽑고, 칼로리는 서버가 식약처 공공 영양성분 데이터로 계산하도록 바꿨습니다. 조회 결과는 FoodNutrition 테이블에 저장해 같은 음식은 다시 조회하지 않고, 식약처에 없는 음식만 LLM 추정값을 쓰되 "추정" 배지를 붙였습니다. 결과가 1,061kcal로 고정되는지 회귀 테스트로 검증합니다.',
        note: '식약처 379kcal/100g × 2봉 280g = 1,061kcal. Before는 AI가 칼로리를 직접 답했을 때입니다.',
        comparisonChart: [{ label: '불닭볶음면 2봉', before: 4000, after: 1061, unit: 'kcal' }],
        evidence: [
          {
            label: '회귀 테스트 (불닭 4000→1061)',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/ai/ai.service.spec.ts#L322-L359',
          },
          {
            label: '서버 재계산 로직 (grounding)',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/ai/calorie.calculator.ts#L81-L121',
          },
        ],
      },
      {
        title: '말하듯 적으면 AI가 식단과 운동으로 나눠 기록',
        content:
          '1차 패스에서 OpenAI Function Calling으로 자연어를 해석해 기록 생성, 수정, 삭제를 실행하고, 2차 패스에서 응답과 맞춤 추천을 만드는 2-pass 에이전트를 설계했습니다. 병렬 tool 호출로 "닭가슴살 먹고 30분 뛰었어" 같은 혼합 입력을 식단과 운동 기록으로 나눴습니다. 턴마다 토큰 사용량을 로그로 남겨, 답변만 만드는 2차 패스에서 도구 규칙을 빼고 역할 안내만 보내도록 줄였습니다. 모델이 준 날짜나 깨진 도구 인자는 서버에서 다시 검증해, 도구 하나가 실패해도 대화 전체가 실패하지 않게 했습니다.',
        note: '로컬 측정, 같은 모델, 고정 6턴 시나리오를 2회씩 보낸 평균입니다. 6턴 모두 수정 전과 같은 작업을 수행했습니다.',
        comparisonChart: [
          { label: '턴당 입력 토큰', before: 3821, after: 3308, unit: 'tokens' },
          { label: '2차 패스 입력 토큰', before: 1228, after: 702, unit: 'tokens' },
        ],
        evidence: [
          {
            label: '2-pass chat 에이전트',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/ai/chat-agent.service.ts#L46-L124',
          },
        ],
      },
      {
        title: '달력을 넘겨도 기다림 없이 뜨는 빠른 화면',
        content:
          '월을 이동할 때마다 500~640ms의 데이터 요청이 반복되던 것을, 월별 스냅샷 캐시(Zustand 스토어 상태를 달마다 보관)와 인접 월 백그라운드 프리페치로 바꿔 캐시가 있으면 요청 없이 바로 전환되게 했습니다. 통계 화면에서만 쓰는 차트 라이브러리(recharts)는 next/dynamic으로 분리해 초기 번들에서 약 98KB(gzip)를 줄였습니다.',
        note: '배포 환경 Network 탭 실측값입니다. 캐시 미스 시 502~638ms, 캐시 히트 시 요청 0회입니다.',
        comparisonChart: [{ label: '월 이동 시 데이터 요청', before: 1, after: 0, unit: '회' }],
        evidence: [
          {
            label: '월별 스냅샷 캐시 + 인접 프리페치',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/web/components/dashboard/CalendarWorkspace.tsx#L67-L144',
          },
          {
            label: '차트 지연 로딩 (next/dynamic)',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/web/components/stats/StatsView.tsx#L15-L18',
          },
        ],
      },
      {
        title: '겉으로 정상이던 로그인 토큰과 사용 한도 결함 고치기',
        content:
          'refresh 토큰을 bcrypt로 비교하고 있었는데, bcrypt는 앞 72바이트만 봅니다. 같은 사용자의 JWT는 앞부분이 같아서, 토큰을 교체한 뒤에도 폐기된 옛 토큰이 계속 통과했습니다. 증상도 테스트도 없던 문제라, 재현으로 확인한 뒤 SHA-256과 조건부 UPDATE 한 번으로 비교와 교체를 같이 처리하도록 다시 구현하고 옛 토큰 거부 테스트를 추가했습니다. 게스트의 AI 사용 한도(10회)는 남은 횟수를 확인하는 단계와 차감하는 단계가 나뉘어 있어 동시 요청에 뚫렸습니다. 두 단계를 조건부 UPDATE 한 번으로 합치고, AI 호출이 실패하면 잡아 둔 1회를 돌려주게 했습니다.',
        note: '로컬 측정입니다. 9회 쓴 게스트로 요청 5개를 동시에 보냈을 때, 수정 전에는 5개가 모두 처리됐고 수정 후에는 1개만 처리되고 나머지는 403입니다.',
        comparisonChart: [
          { label: '동시 요청 5개 후 사용 횟수 (한도 10)', before: 14, after: 10, unit: '회' },
        ],
        evidence: [
          {
            label: 'refresh 토큰 회전 (조건부 UPDATE)',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/auth/auth.service.ts#L225-L239',
          },
          {
            label: '옛 토큰 거부 테스트',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/auth/auth.service.spec.ts#L83-L91',
          },
          {
            label: '게스트 사용 횟수 원자적 차감',
            url: 'https://github.com/smnm1998/fit-fo-yo/blob/66435c541dbc0cf0d9909e9fac74e300ff156924/apps/api/src/ai/guest-quota.service.ts#L17-L43',
          },
        ],
      },
    ],
  },
  {
    slug: 'artune',
    name: 'Artune',
    context: '우아한테크코스 8기 프리코스',
    period: '2025.11 — 2026.11',
    description:
      '사용자가 쓴 일기나 짧은 글에서 AI(OpenAI)가 감정을 읽고, 감정에 더 깊이 몰입하는 Immerse와 차분하게 전환하는 Soothe 두 플레이리스트의 곡을 직접 고르는 서비스입니다. 고른 곡은 iTunes Search API에서 곡명과 아티스트를 대조해 실제 곡을 찾고, 곡이 정해지는 대로 30초 미리듣기와 함께 화면에 하나씩 채웁니다. 프론트엔드와 백엔드는 응답 타입을 공유하는 Turborepo 모노레포로 관리했습니다.',
    tech: [
      'React 19',
      'TypeScript',
      'Vite',
      'Zustand',
      'Emotion',
      'Framer Motion',
      'NestJS',
      'OpenAI API',
      'iTunes Search API',
      'SSE',
      'Turborepo',
      'GitHub Actions',
    ],
    github: 'https://github.com/smnm1998/artune',
    live: 'https://om-artune.vercel.app',
    media: [
      { type: 'image', src: '/projects/artune/result.png' },
      { type: 'image', src: '/projects/artune/input.png' },
      { type: 'image', src: '/projects/artune/skeleton.jpeg' },
      { type: 'image', src: '/projects/artune/m_input.png' },
      { type: 'image', src: '/projects/artune/m_result.png' },
      { type: 'image', src: '/projects/artune/m_list.png' },
      { type: 'image', src: '/projects/artune/m_listen.png' },
    ],
    architectureDiagram: {
      src: '/projects/artune/architecture.html',
      width: 1420,
      height: 652,
    },
    pipeline: {
      stages: [
        { label: '사용자 입력', detail: '감정을 담은 글, POST 스트림 요청' },
        { label: 'OpenAI gpt-6-luna', detail: '감정 분류, 공감 문구, 모드별 선곡' },
        { label: 'iTunes Search', detail: '곡이 완성될 때마다 곡명과 아티스트 대조' },
        { label: '지역 쿼터 선정', detail: '한국:팝:일본 6:3:1, 처음 보는 곡 우선' },
        { label: '곡 단위 전송', detail: '받는 대로 스켈레톤 칸을 채움' },
      ],
      outputs: [
        { label: 'Immerse', detail: '감정 심취 10곡' },
        { label: 'Soothe', detail: '감정 완화 10곡' },
      ],
    },
    sections: [
      {
        title: 'Introduce',
        content:
          '사용자가 쓴 일기나 짧은 글에서 AI(OpenAI)가 감정을 읽고, 감정에 더 깊이 몰입하는 Immerse와 차분하게 전환하는 Soothe 두 플레이리스트의 곡을 직접 고르는 서비스입니다. 고른 곡은 iTunes Search API에서 곡명과 아티스트를 대조해 실제 곡을 찾고, 곡이 정해지는 대로 30초 미리듣기와 함께 화면에 하나씩 채웁니다. 감정마다 디저트 픽셀 아트를 함께 보여 주며, 프론트엔드와 백엔드는 응답 타입을 공유하는 Turborepo 모노레포로 관리했습니다.',
      },
      {
        title: '추천 구조 재설계 — 화면에 채운 곡 19% → 100%',
        content:
          '기존 구조(LLM 시드 → Last.fm 유사곡 → iTunes)에서는 화면에 모드당 평균 1.9곡만 남았습니다. 측정해 보니 시드와 유사곡을 한꺼번에 해석하느라 iTunes 호출 한도에 걸리고 있었고, Last.fm 유사곡은 무드와 상관없는 "함께 들은 곡"이어서 감정이 추천까지 이어지지 않았습니다. LLM이 곡을 직접 고르고, 곡명과 아티스트를 대조하는 해석기로 실제 곡을 찾아 화면이 차면 멈추는 구조로 재설계했습니다. 처음 보는 곡의 해석률 89%, 채택 곡 정밀도 96%(사람 검수 100건)를 확인한 뒤 Last.fm을 제거했고, 같은 26개 입력으로 전후를 비교한 결과 화면 곡은 19%에서 100%로, iTunes 차단은 750건에서 0건으로 개선됐습니다. 곡이 감정에 맞는지는 출처를 가린 블라인드 평가로 확인해, 무드 적합도가 3.67점에서 4.19점(5점 만점)으로 올랐습니다.',
        note: '기준선 2026.11.02(gpt-4.1-mini + Last.fm)와 2026.11.11(gpt-6-luna 직접 선곡) 비교. 같은 26개 입력, 요청 간 120초. 무드 적합도는 출처를 가리고 직접 매긴 블라인드 평가이며 묶음별 차이 평균은 +0.44점입니다.',
        comparisonChart: [{ label: '화면 곡 채움', before: 19, after: 100 }],
        evidence: [
          {
            label: '재설계 전후 비교 분석',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/docs/measurements/2026-11-11-r5/analysis.md',
          },
          {
            label: '블라인드 무드 적합도 결과',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/docs/measurements/2026-11-11-r5/blind/summary.md',
          },
          {
            label: '처음 보는 곡 해석 검증',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/docs/measurements/2026-11-03-holdout/analysis.md',
          },
          {
            label: 'commit 0c4191f (Last.fm 제거)',
            url: 'https://github.com/smnm1998/artune/commit/0c4191f1ee958ac64fb996a9eeed198792996b95',
          },
        ],
      },
      {
        title: '곡 단위 스트리밍 — 첫 곡 12.2초 → 3.2초',
        content:
          'LLM이 27곡짜리 JSON을 모두 생성할 때까지 기다린 뒤에야 곡을 찾기 시작해서, 첫 곡이 보이는 시점이 곧 전체 완료 시점(12.2초)이었습니다. 응답 스트림에서 곡 하나가 완성되는 즉시 꺼내 iTunes에서 찾고 바로 보내는 곡 단위 스트리밍(POST 스트림, SSE 형식)으로 바꿨습니다. 곡이 완성된 순간은 문자열과 이스케이프, 괄호 깊이를 추적하는 JSON 조각 스캐너를 직접 만들어 판단했고, 곡이 어떤 순서로 도착해도 최종 10곡이 같도록 지역 배분 규칙을 설계해 무작위 500가지 경우를 테스트로 고정했습니다. 같은 입력 12개를 이전 서버와 번갈아 보내 비교한 결과, 첫 곡 도착 시간(p50)이 12.19초에서 3.18초로 줄었습니다. 이어서 첫 곡이 와도 화면 전환 애니메이션(1.6초)이 끝나야 보이던 것을 스켈레톤 결과 화면으로 바꿔, 첫 곡이 화면에 보이는 시점을 3.92초에서 2.28초로 앞당겼습니다(모의 서버 기준).',
        note: '같은 입력 12개를 이전 빌드와 번갈아 보낸 A/B 측정, 요청 간 120초. 전체 완료는 12.19초에서 8.88초로 줄었습니다. 목표(첫 곡 2.5초, 전체 8초)는 아직 맞추지 못했고, 첫 곡 3.18초는 OpenAI 첫 응답 1.6초와 공감 문구 0.8초, 첫 곡 생성과 해석 0.8초로 나뉩니다.',
        timingChart: [
          {
            label: '이전 (완료 후 한 번에)',
            segments: [{ label: '첫 곡까지', seconds: 12.19 }],
          },
          {
            label: '곡 단위 스트리밍',
            segments: [{ label: '첫 곡까지', seconds: 3.18 }],
          },
        ],
        evidence: [
          {
            label: '스트리밍 A/B 측정 결과',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/docs/measurements/2026-11-10-latency-ab/summary.md',
          },
          {
            label: 'JSON 조각 스캐너 (PickStreamParser)',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/apps/backend/src/openai/pick-stream.ts#L22',
          },
          {
            label: '도착 순서와 무관한 결과 테스트 (무작위 500가지)',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/apps/backend/src/music/utils/region-quota.util.spec.ts#L281-L283',
          },
          {
            label: 'commit 5a67e8c (곡 단위 스트리밍)',
            url: 'https://github.com/smnm1998/artune/commit/5a67e8cb5bc6b5785623075f76433e5e79891f82',
          },
          {
            label: 'commit ea8ac2d (스켈레톤 결과 화면)',
            url: 'https://github.com/smnm1998/artune/commit/ea8ac2d3d957af428b14caf5c1e362794250fbd7',
          },
        ],
      },
      {
        title: '겉으로 멀쩡하던 실패를 찾아 고정',
        content:
          '화면을 확인하다가, 곡을 받는 도중 연결이 끊기면 서버가 종료되는 버그를 발견했습니다. 지역 배분 결과의 Promise는 만들 때 시작하는데 받는 쪽은 AI가 곡을 다 쓴 뒤에야 await해서, 그 사이 취소로 생긴 거부를 받을 곳이 없던 것이 원인이었습니다(Node는 처리되지 않은 거부를 만나면 프로세스를 종료합니다). 결과를 만든 자리에서 거부를 처리하도록 고치고, 수정 전 코드에서 실패하는 회귀 테스트로 고정했습니다. 또 설정 파일 없이 아무것도 검사하지 않은 채 늘 성공하던 lint를 ESLint 10과 GitHub Actions CI(lint, 타입 검사, 테스트, 빌드)로 바꿨고, 새 규칙이 찾아낸 실제 결함 3건도 고쳤습니다. 꺼져 있던 백엔드 strict는 그보다 앞서 따로 켰습니다.',
        note: '테스트는 백엔드 212개, 프론트 110개입니다(2026.11.28 기준).',
        evidence: [
          {
            label: 'commit b2f6549 (서버 종료 버그 수정, 회귀 테스트)',
            url: 'https://github.com/smnm1998/artune/commit/b2f65496f1e18919c10fe26ea9195db32cba25bc',
          },
          {
            label: '수정한 줄',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/apps/backend/src/music/utils/region-quota.util.ts#L339',
          },
          {
            label: 'CI 워크플로',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/.github/workflows/ci.yml',
          },
          {
            label: 'commit 224179f (lint가 찾은 결함 수정)',
            url: 'https://github.com/smnm1998/artune/commit/224179f059e6721e791a0b9c9ef10ee7dca0456b',
          },
          {
            label: 'commit d25a43a (백엔드 strict)',
            url: 'https://github.com/smnm1998/artune/commit/d25a43a32b65f9c182ae0507eef0bf9228183825',
          },
        ],
      },
      {
        title: '리디자인 — 바꾸고, 재서 확인하기',
        content:
          '어두운 Glassmorphism 화면을 라이트(회백색, 초록) 테마로 바꾸면서 단계마다 실제 폭 스크린샷과 측정으로 확인했습니다. 입력과 결과 화면 사이 전환을 1.0초에서 0.5초 교차 페이드로 바꾼 뒤 투명도를 재다가, "다시하기" 때 결과가 먼저 비워져 빈 화면만 흐려지던 문제를 발견해 화면이 사라지는 동안만 마지막 결과를 유지하도록(useIsPresent) 고쳤습니다. 스크롤 위치를 재다가는 PC 왼쪽 패널의 sticky가 원래부터 고정되지 않던 것을 찾았고, 조상 요소의 overflow-x: hidden이 스크롤 상자가 되는 것이 원인이어서 clip으로 바꿔 고정했습니다. 3열 그리드에서 10곡 중 1곡이 남는 문제는 서버의 곡 수를 바꾸지 않고 첫 곡 소개 카드 1곡과 3×3 배치로 풀었고, 글자색 대비는 모두 WCAG AA 기준(4.5 : 1) 이상으로 맞췄습니다.',
        evidence: [
          {
            label: 'commit 89403ff (교차 페이드, 나가는 화면 결과 유지)',
            url: 'https://github.com/smnm1998/artune/commit/89403ff8ff57ac5c05ac786ee38812a95bf9d8a0',
          },
          {
            label: 'commit 3ead7f8 (PC 결과 화면, sticky 수정)',
            url: 'https://github.com/smnm1998/artune/commit/3ead7f8b29adea4709ca9b8d3aeccea84fbe0c4c',
          },
          {
            label: 'commit 877d611 (모바일 결과 화면)',
            url: 'https://github.com/smnm1998/artune/commit/877d6114af5d30060629a1343f0677f5a022919c',
          },
        ],
      },
      {
        title: '초기 버전 — Spotify에서 iTunes로, 측정 기반 최적화',
        content:
          'Spotify가 개발자 정책을 바꾸면서(Premium 계정 강제, 개발 모드 사용자 제한) 음악 추천을 iTunes Search API로 완전히 옮겼습니다. 이 과정에서 한국, 미국, 일본 순으로 국가를 폴백하는 로직이 rate limit 상황에서 호출을 3배로 늘리고, 일시적 429 결과가 캐시에 남아 최대 1시간 동안 특정 아티스트가 추천에서 빠지는 결함을 발견해, 상태를 정상과 일시적 오류, rate limit으로 나눠 처리하도록 고쳤습니다. 이어서 단계별 타이밍 로그로 병목을 분해하니 GPT 호출이 52%, iTunes 순차 호출이 48%였고, 심취와 완화 두 모드의 iTunes 조회를 병렬화해 이 구간을 8.6초에서 4.5초로 줄이고 GPT가 고르는 아티스트를 40명에서 25명으로 줄여 응답 시간을 17.9초에서 11.6초로 35% 단축했습니다. 단계마다 당시 구조의 추천 수율 20/20이 유지되는지 확인했습니다.',
        note: '2026년 5~7월, 아티스트 기반 초기 버전(모드당 20곡) 기준 수치입니다. 차트는 단계별 3회 평균이며, 가운데 단계는 한 번의 GPT 응답이 12.9초로 길어 평균이 올라갔습니다. [timing] 계측은 지금 구조(스트리밍)에서도 남아 있습니다.',
        timingChart: [
          {
            label: 'baseline',
            segments: [
              { label: 'GPT 분석', seconds: 9.3 },
              { label: 'iTunes 호출', seconds: 8.6 },
            ],
          },
          {
            label: '병렬화',
            segments: [
              { label: 'GPT 분석', seconds: 10.3 },
              { label: 'iTunes 호출', seconds: 4.5 },
            ],
          },
          {
            label: 'GPT 출력 축소',
            segments: [
              { label: 'GPT 분석', seconds: 7.5 },
              { label: 'iTunes 호출', seconds: 4.1 },
            ],
          },
        ],
        evidence: [
          {
            label: 'itunes.service.ts (당시 코드)',
            url: 'https://github.com/smnm1998/artune/blob/f18d2e51a16b94a414b2d22f98f7bd7bac8246a3/apps/backend/src/itunes/itunes.service.ts#L34-L64',
          },
          {
            label: 'commit fe5ec41 (상태 구분 수정)',
            url: 'https://github.com/smnm1998/artune/commit/fe5ec4142d4b6b94a97142fc6975a0b54e0b2f4f',
          },
          {
            label: 'commit 8af492d (응답 시간 최적화)',
            url: 'https://github.com/smnm1998/artune/commit/8af492d4a41403b5d90fef9e6458470c549ee819',
          },
          {
            label: '실측 원시 로그',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/docs/measurements/2026-07-21-response-timing/response-timing.log',
          },
          {
            label: '[timing] 계측 코드 (현재 스트리밍)',
            url: 'https://github.com/smnm1998/artune/blob/4c444f9877e1b91439894e6d46d2554b60a0e936/apps/backend/src/emotion/emotion.service.ts#L227',
          },
        ],
      },
    ],
  },
  {
    slug: 'sangsang',
    name: '대한민국 지역문화 챗봇 시스템',
    context: '팀 프로젝트 · 학생창업 300 선정',
    period: '2024.09 — 2025.02',
    description:
      '대한민국 지역문화(고궁, 유적지, 전통주 등)를 대화형으로 안내하는 챗봇 서비스입니다. OpenAI API 기반 챗봇에 지역별 콘텐츠 큐레이션을 결합한 팀 프로젝트로, 학생창업 300·경북콘텐츠진흥원 액셀러레이터 선정 등 실제 외부 검증을 받았습니다. 저는 화면 UI·인터랙션과 퍼블리싱을 담당했습니다.',
    tech: [
      'Django',
      'Django REST Framework',
      'OpenAI API',
      'HTML',
      'CSS',
      'jQuery',
      'Swiper',
      'MySQL',
      'NGINX',
      'Gunicorn',
      'Vultr',
    ],
    github: 'https://github.com/smnm1998/culture_chatbot',
    live: '',
    media: [
      { type: 'image', src: '/projects/sangsang/main.png', width: 572, height: 1247 },
      { type: 'image', src: '/projects/sangsang/local.png', width: 576, height: 1245 },
      { type: 'image', src: '/projects/sangsang/chatting.png', width: 572, height: 1247 },
    ],
    sections: [
      {
        title: 'Introduce',
        content:
          '대한민국 지역문화(고궁, 유적지, 전통주 등)를 대화형으로 안내하는 챗봇 서비스입니다. OpenAI API 기반 챗봇에 지역별 콘텐츠 큐레이션을 결합한 팀 프로젝트로, 학생창업 300·경북콘텐츠진흥원 액셀러레이터 선정 등 실제 외부 검증을 받았습니다. 저는 화면 UI·인터랙션과 퍼블리싱을 담당했습니다.',
      },
      {
        title: '타이핑 이펙트와 AJAX 필터링, 그리고 스트리밍 버그 수정',
        content:
          '재귀 함수와 setTimeout으로 실제 대화처럼 한 글자씩 나타나는 타이핑 이펙트를 구현했고, Swiper 기반 추천 질문 카드와 AJAX 기반 도→시/군 계층형 지역 필터를 페이지 새로고침 없이 동작하도록 만들었습니다. API 응답 상태에 따라 입력창을 잠그고 로딩 애니메이션을 넣어 비동기 통신 중 중복 요청이 발생하지 않도록 했습니다. 스트리밍 완료 후 실제 응답 대신 상태값만 반환되는 구조적 버그와 이벤트 핸들러 내 메서드 중복 정의를 원인으로 찾아 수정했습니다.',
        note: '당시 git 사용이 익숙하지 않아 코드를 압축 파일로 직접 전달하며 작업해, 이 작업은 git 커밋 이력에는 반영되어 있지 않습니다.',
      },
      {
        title: '성과',
        content:
          '보드게임과 연계한 "교육+오락" 컨셉으로 학생창업 300에 선정됐고, 경북콘텐츠진흥원 액셀러레이터 사업에도 선정돼 2024 코엑스 에듀테크 페어에 참가했습니다.',
        evidence: [
          {
            label: 'README 주요 성과',
            url: 'https://github.com/smnm1998/culture_chatbot/blob/f1f7b876dab864896df7197601ae8b0c633016b8/README.md#L154-L160',
          },
        ],
      },
    ],
  },
];
