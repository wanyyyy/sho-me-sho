import {
  fitPages,
  fitZoom,
  MIN_ZOOM,
  pageContentHeight,
} from "./print-fit.lib";

/** happy-dom 은 레이아웃을 계산하지 않아 offsetHeight 를 직접 정해 준다 */
function pageOf(height: number, marked = true) {
  const page = document.createElement("section");
  if (marked) page.setAttribute("data-print-page", "");
  Object.defineProperty(page, "offsetHeight", { get: () => height });
  return page;
}

function sheetOf(...pages: HTMLElement[]) {
  const sheet = document.createElement("div");
  sheet.append(...pages);
  return sheet;
}

describe("fitZoom", () => {
  it("내용이 용지 안에 들어오면 줄이지 않는다", () => {
    expect(fitZoom(900, 1000)).toBe(1);
    expect(fitZoom(1000, 1000)).toBe(1);
  });

  it("넘치면 넘친 비율만큼 줄인다", () => {
    expect(fitZoom(1250, 1000)).toBe(0.8);
  });

  it("최소 배율 아래로는 줄이지 않는다", () => {
    expect(fitZoom(5000, 1000)).toBe(MIN_ZOOM);
  });
});

describe("fitPages", () => {
  const available = pageContentHeight("portrait");

  it("넘치는 장만 줄이고 나머지는 그대로 둔다", () => {
    const fits = pageOf(available - 10);
    const overflows = pageOf(available / 0.9);
    fitPages(sheetOf(fits, overflows), "portrait");

    expect(fits.style.zoom).toBe("");
    expect(Number(overflows.style.zoom)).toBeCloseTo(0.9, 2);
  });

  it("장 표시가 없으면 시트의 첫 자식을 한 장으로 맞춘다", () => {
    const frame = pageOf(pageContentHeight("landscape") / 0.8, false);
    fitPages(sheetOf(frame), "landscape");

    expect(Number(frame.style.zoom)).toBeCloseTo(0.8, 2);
  });

  it("내용이 다시 줄어들면 축소를 푼다", () => {
    let height = available * 2;
    const page = document.createElement("section");
    Object.defineProperty(page, "offsetHeight", { get: () => height });
    const sheet = sheetOf(page);

    fitPages(sheet, "portrait");
    expect(page.style.zoom).toBe(String(MIN_ZOOM));

    height = available - 1;
    fitPages(sheet, "portrait");
    expect(page.style.zoom).toBe("");
  });
});
