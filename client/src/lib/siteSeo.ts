import { GOODS_PRICE } from "../pages/goodsSurveyContent";

export const SITE_ORIGIN = "https://www.pawever.kr";
export const SITE_CONTACT_EMAIL = "pawever01@gmail.com";
export const SITE_SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/pawever.kr/" },
  { label: "Threads", href: "https://www.threads.com/@pawever.kr" },
];

const BRAND = "포에버(PAW-EVER)";
const PRODUCT_PATH = "/goods-survey";
const PRODUCT_NAME = "반려동물 맞춤 3D 전신 피규어";
const PRODUCT_IMAGE = "/goods-survey/flea-hand.webp";

export const SEO_PAGES: Record<string, { title: string; description: string }> =
  {
    "/": {
      title: `${BRAND} | 반려견 일상 기록 · 반려동물 3D 피규어 맞춤 제작`,
      description:
        "포에버는 반려견의 일상과 건강 변화를 기록하고 병원 상담을 준비할 수 있도록 돕습니다. 반려동물 사진으로 만드는 맞춤 3D 피규어도 만나보세요.",
    },
    "/service": {
      title: `${BRAND} | 반려견 건강 변화 기록과 병원 상담 준비`,
      description:
        "반려견의 식사·산책·수면을 기록하고 주간 변화를 비교하는 포에버의 반려견 생애주기 케어 서비스를 소개합니다.",
    },
    [PRODUCT_PATH]: {
      title: `${BRAND} | 반려동물 3D 피규어 맞춤 제작·주문`,
      description:
        "반려동물 사진으로 우리 아이를 닮은 3D 전신 피규어를 맞춤 제작합니다. 실제 제작 사례와 구매 후기, 가격, 제작 기간 및 배송 방법을 확인하세요.",
    },
    "/roadmap": {
      title: `${BRAND} | 반려견 생애주기 케어 로드맵`,
      description:
        "반려견 일상 기록과 변화 요약, 전문가 상담 준비에서 생애주기 케어까지 이어지는 포에버의 개발 계획을 확인하세요.",
    },
    "/app": {
      title: `${BRAND} 앱 | 반려견 일상 기록과 주간 변화 비교`,
      description:
        "반려견의 식사·산책·수면을 기록하고 주간 변화를 확인하는 포에버 앱의 기능과 설치 방법을 안내합니다.",
    },
    "/contact": {
      title: `${BRAND} | 피규어 제작·배송 및 서비스 문의`,
      description:
        "포에버 맞춤 피규어의 주문, 제작, 배송과 앱 이용 및 제휴에 관한 공식 문의처를 안내합니다.",
    },
    "/terms": {
      title: `이용약관 | ${BRAND}`,
      description: "포에버 서비스 이용약관을 안내합니다.",
    },
    "/privacy": {
      title: `개인정보처리방침 | ${BRAND}`,
      description: "포에버의 개인정보 처리와 보호 방침을 안내합니다.",
    },
    "/account-deletion": {
      title: `계정·데이터 삭제 안내 | ${BRAND}`,
      description: "포에버 앱 계정과 데이터 삭제 요청 방법을 안내합니다.",
    },
  };

const UNLISTED_TITLES: Record<string, string> = {
  "/goods-survey/order": `우리 아이 피규어 주문 | ${BRAND}`,
  "/flea": `삼육대 콩콩마켓 전용가 | ${BRAND}`,
  "/unsubscribe": `수신 거부 | ${BRAND}`,
};

export function seoForPath(value: string) {
  const pathname = value.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const page = SEO_PAGES[pathname];

  return {
    pathname,
    title: page?.title ?? UNLISTED_TITLES[pathname] ?? BRAND,
    description: page?.description ?? "포에버 서비스 안내",
    canonical: page ? `${SITE_ORIGIN}${pathname}` : null,
    robots: page
      ? "index, follow, max-image-preview:large"
      : "noindex, nofollow",
  };
}

export function siteStructuredData(pathname: string) {
  const page = seoForPath(pathname);
  if (!page.canonical) return null;

  const organizationId = `${SITE_ORIGIN}/#organization`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const productId = `${SITE_ORIGIN}${PRODUCT_PATH}#product`;
  const isProduct = page.pathname === PRODUCT_PATH;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "포에버",
      alternateName: "PAW-EVER",
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/logo-mark.png`,
      email: SITE_CONTACT_EMAIL,
      sameAs: SITE_SOCIAL_LINKS.map(({ href }) => href),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: BRAND,
      url: `${SITE_ORIGIN}/`,
      inLanguage: "ko-KR",
      publisher: { "@id": organizationId },
    },
    {
      "@type": "WebPage",
      "@id": `${page.canonical}#webpage`,
      url: page.canonical,
      name: page.title,
      description: page.description,
      inLanguage: "ko-KR",
      isPartOf: { "@id": websiteId },
      ...(isProduct ? { mainEntity: { "@id": productId } } : {}),
    },
  ];

  if (isProduct) {
    graph.push({
      "@type": "Product",
      "@id": productId,
      name: PRODUCT_NAME,
      description:
        "반려동물 사진의 얼굴, 털색과 무늬를 살려 3D 모델링·출력·마감하는 맞춤 전신 피규어입니다.",
      image: `${SITE_ORIGIN}${PRODUCT_IMAGE}`,
      brand: { "@id": organizationId },
      offers: {
        "@type": "Offer",
        price: GOODS_PRICE.presale,
        priceCurrency: "KRW",
        url: page.canonical,
        seller: { "@id": organizationId },
      },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    char =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]!
  );

export function seoHeadHtml(pathname: string) {
  const page = seoForPath(pathname);
  const marker = "data-pawever-seo";
  const meta = (attribute: string, key: string, value: string) =>
    `<meta ${marker} ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  const tags = [
    `<title ${marker}>${escapeHtml(page.title)}</title>`,
    meta("name", "description", page.description),
    meta("name", "robots", page.robots),
  ];

  if (page.canonical) {
    const isProduct = page.pathname === PRODUCT_PATH;
    const image = `${SITE_ORIGIN}${isProduct ? PRODUCT_IMAGE : "/logo.png"}`;
    tags.push(
      `<link ${marker} rel="canonical" href="${escapeHtml(page.canonical)}" />`,
      meta("property", "og:title", page.title),
      meta("property", "og:description", page.description),
      meta("property", "og:type", "website"),
      meta("property", "og:site_name", BRAND),
      meta("property", "og:locale", "ko_KR"),
      meta("property", "og:url", page.canonical),
      meta("property", "og:image", image),
      meta(
        "property",
        "og:image:alt",
        isProduct ? "손 위에 놓인 포에버 맞춤 피규어" : "포에버 로고"
      ),
      meta("name", "twitter:card", "summary_large_image"),
      meta("name", "twitter:title", page.title),
      meta("name", "twitter:description", page.description),
      meta("name", "twitter:image", image)
    );
  }

  const schema = siteStructuredData(pathname);
  if (schema) {
    tags.push(
      `<script ${marker} type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`
    );
  }

  return tags.join("\n");
}
