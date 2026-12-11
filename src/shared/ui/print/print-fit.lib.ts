import type { PrintOrientation } from "./print-sheet.ui";

/** 시트 안에서 용지 한 장에 해당하는 요소 표시. 없으면 시트의 첫 자식 하나를 한 장으로 본다 */
export const PRINT_PAGE_ATTRIBUTE = "data-print-page";

const PX_PER_MM = 96 / 25.4;
const PAGE_HEIGHT_MM: Record<PrintOrientation, number> = {
  portrait: 297,
  landscape: 210,
};
/** PrintSheet 의 안쪽 여백 (위·아래 각각) */
const MARGIN_MM = 12;
/** 프린터가 못 찍는 가장자리만큼 용지가 줄어도 넘치지 않게 두는 여유 (위·아래 각각) */
const PRINTER_MARGIN_MM = 7;
/** 이보다 작게는 줄이지 않는다 (글자가 읽히지 않는다). 그래도 넘치면 다음 장으로 넘어간다 */
export const MIN_ZOOM = 0.7;

/** 한 장에 쓸 수 있는 높이(px) */
export function pageContentHeight(orientation: PrintOrientation): number {
  return (
    (PAGE_HEIGHT_MM[orientation] - (MARGIN_MM + PRINTER_MARGIN_MM) * 2) *
    PX_PER_MM
  );
}

/** 내용 높이가 쓸 수 있는 높이를 넘으면 그만큼 줄이는 배율 (1 이하, MIN_ZOOM 이상) */
export function fitZoom(contentHeight: number, available: number): number {
  if (contentHeight <= available) return 1;
  return Math.max(
    MIN_ZOOM,
    Math.floor((available / contentHeight) * 1000) / 1000,
  );
}

/** 늘어나는 여백(min-height·flex)을 빼고 잰 내용 높이 */
function contentHeightOf(page: HTMLElement): number {
  const { minHeight, flex, zoom } = page.style;
  page.style.minHeight = "0";
  page.style.flex = "none";
  page.style.zoom = "";
  const height = page.offsetHeight;
  page.style.minHeight = minHeight;
  page.style.flex = flex;
  page.style.zoom = zoom;
  return height;
}

/**
 * 장마다 내용이 A4 한 장을 넘으면 그 장만 zoom 으로 줄인다.
 * zoom 은 인라인 스타일이라 인쇄용 복제본에도 그대로 따라간다
 */
export function fitPages(sheet: HTMLElement, orientation: PrintOrientation) {
  const available = pageContentHeight(orientation);
  const marked = sheet.querySelectorAll<HTMLElement>(
    `[${PRINT_PAGE_ATTRIBUTE}]`,
  );
  const pages =
    marked.length > 0
      ? [...marked]
      : [sheet.firstElementChild].filter((el) => el instanceof HTMLElement);
  for (const page of pages) {
    const zoom = fitZoom(contentHeightOf(page), available);
    const next = zoom === 1 ? "" : String(zoom);
    if (page.style.zoom !== next) page.style.zoom = next;
  }
}
