import { expect, test } from "@playwright/test";
import { GOODS_PRICE } from "../client/src/pages/goodsSurveyContent";
import { mockCampaign } from "./fixtures/api";

const site = "https://www.pawever.kr";

test("판매 페이지의 초기 HTML에 상품, 대표 URL과 FAQ가 있다", async ({
  request,
}) => {
  const response = await request.get("/goods-survey?utm_source=naver");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain(
    "포에버(PAW-EVER) | 반려동물 3D 피규어 맞춤 제작·주문"
  );
  expect(html).toContain(`rel="canonical" href="${site}/goods-survey"`);
  expect(html).not.toContain("noindex");
  expect(html).not.toContain("지금은 주문을 받지 않아요");
  expect(html).toContain("배송비와 제작 기간은 어떻게 되나요?");
  expect(html).toContain('"@type":"Organization"');
  expect(html).toContain('"@type":"Product"');
  expect(html).toContain(
    `"price":${GOODS_PRICE.presale},"priceCurrency":"KRW"`
  );
  expect(html).not.toContain('"availability"');
});

test("사이트맵은 공개 주소를 포함하고 주문 폼과 행사 주소를 제외한다", async ({
  request,
}) => {
  const [sitemap, robots] = await Promise.all([
    request.get("/sitemap.xml"),
    request.get("/robots.txt"),
  ]);
  expect(sitemap.ok()).toBeTruthy();
  expect(sitemap.headers()["content-type"]).toMatch(/xml/);
  const xml = await sitemap.text();
  expect(xml).toContain(`<loc>${site}/</loc>`);
  expect(xml).toContain(`<loc>${site}/goods-survey</loc>`);
  expect(xml).not.toMatch(/\/admin|\/goods-survey\/order|\/flea|\/unsubscribe/);
  expect(await robots.text()).toContain(`Sitemap: ${site}/sitemap.xml`);
});

test("별도 앱 경로는 홈 화면을 먼저 내려보내지 않는다", async ({ request }) => {
  for (const path of [
    "/flea",
    "/goods-survey/order?channel=flea",
    "/admin/orders",
    "/unsubscribe",
  ]) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    const html = await response.text();
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).not.toContain("data-prerender-path");
  }
});

test("홈에서 판매 안내로 이동하면 메타데이터가 상품에 맞게 바뀐다", async ({
  page,
}) => {
  await mockCampaign(page, { goodsOpen: true });
  await page.goto("/");
  await expect(page).toHaveTitle(/반려견 일상 기록/);
  await page.getByRole("link", { name: "우리 아이 피규어 알아보기" }).click();
  await expect(page).toHaveTitle(/3D 피규어 맞춤 제작·주문/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${site}/goods-survey`
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "index, follow, max-image-preview:large"
  );
});
