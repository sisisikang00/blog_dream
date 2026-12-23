/**
 * 네 블로그의 설정입니다. 어떤 블로그로 빌드할지는 환경변수 NEXT_PUBLIC_SITE (cad | lost | trip | word) 로 고릅니다.
 * 글은 content/<블로그>/*.md 에 있습니다.
 */
export interface CategoryItem {
  slug: string;
  name: string;
  description: string;
}
export interface SiteConfig {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  headline: string;
  tagline: string;
  description: string;
  disclaimer: string;
  searchHint: string;
  about: string[];
  /** 64x64 기준 아이콘 path */
  icon: string;
  colors: { night: string; ink: string; sub: string; line: string; soft: string; accent: string; gold: string };
  categories: CategoryItem[];
}

export const SITES: Record<string, SiteConfig> = {
  cad: {
    id: "cad",
    name: "도면 응급실",
    nameEn: "CAD & SketchUp Fix",
    url: "https://cad.sisidetail.space",
    headline: "오토캐드·스케치업 문제 해결",
    tagline: "오토캐드와 스케치업에서 막히는 문제를 증상부터 찾아 해결합니다",
    description:
      "글자가 물음표로 나오는 도면, 무거워진 스케치업 모델처럼 작업을 멈추게 하는 문제를 원인과 순서대로 정리합니다.",
    disclaimer:
      "메뉴 이름과 화면은 프로그램 버전에 따라 다를 수 있습니다. 도면을 정리하기 전에는 사본을 먼저 저장해 주세요. 이 사이트는 Autodesk, Trimble과 관계없는 개인 운영 사이트입니다.",
    searchHint: "검색 (예: 물음표, PURGE)",
    about: [
      "도면을 열었는데 글자가 깨지거나 모델이 느려지면 하던 일이 멈춥니다. 이 사이트는 그럴 때 바로 따라 할 수 있도록 증상, 원인, 해결 순서로 글을 정리합니다.",
      "명령어와 메뉴는 Autodesk와 SketchUp의 공식 도움말로 확인하고, 되돌릴 수 없는 작업은 먼저 알려 드립니다.",
    ],
    icon: "M10 50 32 10l22 40H42l-10-19-10 19zM20 54h24v4H20z",
    colors: { night: "#17263a", ink: "#17212e", sub: "#55657a", line: "#d8e0ea", soft: "#f3f6fa", accent: "#c2410c", gold: "#ffb454" },
    categories: [
      { slug: "autocad", name: "오토캐드", description: "글꼴, 용량, 출력처럼 오토캐드에서 자주 막히는 문제" },
      { slug: "sketchup", name: "스케치업", description: "느려진 모델 정리와 캐드 도면 불러오기" },
    ],
  },
  lost: {
    id: "lost",
    name: "분실물 찾기 노트",
    nameEn: "Lost & Found Note",
    url: "https://lost.sisidetail.space",
    headline: "잃어버린 곳별 연락처와 순서",
    tagline: "지하철·택시에서 물건을 잃어버렸을 때 어디에 먼저 연락할지 정리합니다",
    description:
      "지하철 유실물센터 연락처, 택시 차량번호 찾는 법, 주운 물건의 보상금과 보관 기간까지 분실물에 필요한 정보를 모았습니다.",
    disclaimer:
      "이 사이트는 경찰청이나 교통 운영기관의 공식 사이트가 아닙니다. 전화번호와 운영 시간은 바뀔 수 있으니 글에 적힌 확인 날짜를 보시고, 방문 전에는 해당 기관에 확인해 주세요.",
    searchHint: "검색 (예: 지하철, 택시)",
    about: [
      "물건을 잃어버리면 어디에 전화할지 찾는 데 시간이 다 갑니다. 이 사이트는 잃어버린 장소별로 연락할 곳과 물어볼 내용을 먼저 보여 드립니다.",
      "전화번호와 절차는 기관이 공개한 자료로 확인하고, 글마다 확인한 날짜를 적습니다.",
    ],
    icon: "M27 8a19 19 0 1 1 0 38 19 19 0 0 1 0-38zm0 7a12 12 0 1 0 0 24 12 12 0 0 0 0-24zM41 45l5-5 12 12-5 5z",
    colors: { night: "#12343b", ink: "#142a2f", sub: "#4f686d", line: "#d3e3e5", soft: "#f0f7f7", accent: "#0f766e", gold: "#ffd166" },
    categories: [
      { slug: "transit", name: "대중교통", description: "지하철과 택시에서 잃어버렸을 때 연락할 곳" },
      { slug: "rule", name: "보관·보상", description: "주운 물건의 신고, 보관 기간, 보상금" },
    ],
  },
  trip: {
    id: "trip",
    name: "대구 근교 나들이",
    nameEn: "Daegu Weekend",
    url: "https://trip.sisidetail.space",
    headline: "대구·경북 축제와 나들이 일정",
    tagline: "대구와 경북에서 열리는 축제의 날짜와 시간을 주최 측 발표로 확인해 정리합니다",
    description:
      "대구·경북 축제의 날짜, 시간, 장소를 모으고 날씨로 취소되기 쉬운 행사는 확인하는 방법까지 함께 정리합니다.",
    disclaimer:
      "행사 일정은 날씨와 주최 측 사정으로 바뀔 수 있습니다. 출발 전에 주최 측 공지를 확인해 주세요. 이 사이트는 지자체나 행사 주최 측의 공식 사이트가 아닙니다.",
    searchHint: "검색 (예: 수성못, 곶감)",
    about: [
      "나들이 정보는 작년 날짜가 그대로 돌아다니는 경우가 많습니다. 이 사이트는 올해 날짜가 발표된 행사와 아직 발표되지 않은 행사를 나눠 적습니다.",
      "직접 다녀오지 않은 곳을 다녀온 것처럼 쓰지 않습니다. 일정은 주최 측 발표와 보도로 확인하고 확인한 날짜를 적습니다.",
    ],
    icon: "M32 6a18 18 0 0 1 18 18c0 13-18 34-18 34S14 37 14 24A18 18 0 0 1 32 6zm0 11a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
    colors: { night: "#2b2350", ink: "#231d3b", sub: "#645d7d", line: "#e0dcef", soft: "#f6f4fc", accent: "#7c3aed", gold: "#ffd34e" },
    categories: [
      { slug: "festival", name: "축제 일정", description: "대구·경북 축제의 날짜, 시간, 장소" },
      { slug: "tip", name: "출발 전 확인", description: "취소 확인, 교통처럼 떠나기 전에 볼 것" },
    ],
  },
  word: {
    id: "word",
    name: "한 줄 문구 노트",
    nameEn: "Short Message Note",
    url: "https://word.sisidetail.space",
    headline: "그대로 옮겨 쓰는 짧은 문구",
    tagline: "화환, 안내문, 인사말처럼 막상 쓰려면 막히는 짧은 글을 상황별로 모았습니다",
    description:
      "개업 화환 문구, 가게 휴무 안내문, 퇴사 인사처럼 짧지만 고민되는 글을 받는 사람과 상황에 맞춰 골라 쓸 수 있게 정리합니다.",
    disclaimer:
      "문구는 이 사이트에서 직접 쓴 예시입니다. 개인적인 용도와 가게 안내문에 자유롭게 고쳐 쓰셔도 됩니다.",
    searchHint: "검색 (예: 개업, 퇴사)",
    about: [
      "짧은 글일수록 쓰기 어렵습니다. 이 사이트는 화환 리본, 가게 문 앞 안내문, 회사 메신저 인사처럼 바로 써야 하는 글을 상황별로 모읍니다.",
      "예시만 늘어놓지 않고, 글자 수나 빠뜨리기 쉬운 내용처럼 고를 때 필요한 기준도 함께 적습니다.",
    ],
    icon: "M8 12h48v32H30L18 56V44H8zM18 22v4h28v-4zm0 9v4h18v-4z",
    colors: { night: "#4a1d2f", ink: "#33161f", sub: "#7a5b66", line: "#eddbe1", soft: "#fcf5f7", accent: "#be185d", gold: "#ffcf6b" },
    categories: [
      { slug: "event", name: "축하·경조사", description: "화환과 카드에 쓰는 짧은 문구" },
      { slug: "shop", name: "가게 안내문", description: "휴무, 이전처럼 손님에게 알리는 글" },
      { slug: "work", name: "회사 인사", description: "퇴사, 부서 이동 때 보내는 인사말" },
    ],
  },
};

export const SITE: SiteConfig = SITES[process.env.NEXT_PUBLIC_SITE || "cad"] ?? SITES.cad;
