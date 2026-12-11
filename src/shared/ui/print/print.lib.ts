const FRAME_ATTRIBUTE = "data-print-frame";
const ROOT_ATTRIBUTE = "data-print-root";

/** 인쇄창을 띄웠으면 "printed", 인쇄를 지원하지 않는 환경이면 "unsupported" */
export type PrintResult = "printed" | "unsupported";

/* 앱 내 브라우저(카카오톡·네이버·인스타그램 등 WebView)는 window.print 가 동작하지 않는다 */
const IN_APP_BROWSER =
  /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|; wv\)/i;
/* 모바일 브라우저(특히 안드로이드 크롬)는 iframe 만 따로 인쇄하지 못한다 */
const MOBILE_BROWSER = /Android|iPhone|iPad|iPod/i;

/**
 * 시트 복제본을 현재 문서에 붙여 창 전체를 인쇄한다.
 * 나머지 화면은 index.css 의 인쇄 규칙이 숨긴다.
 * 안드로이드는 print() 가 바로 반환되고 afterprint 도 일찍 올 수 있어,
 * 복제본은 다음 인쇄 때 치운다 (화면에서는 항상 숨김)
 */
function printInPage(content: HTMLElement, title: string) {
  document.querySelector(`[${ROOT_ATTRIBUTE}]`)?.remove();

  const root = document.createElement("div");
  root.setAttribute(ROOT_ATTRIBUTE, "");
  root.setAttribute("aria-hidden", "true");
  root.appendChild(content.cloneNode(true));
  document.body.appendChild(root);

  const previousTitle = document.title;
  document.title = title;
  window.addEventListener(
    "afterprint",
    () => {
      document.title = previousTitle;
    },
    { once: true },
  );
  window.print();
}

function waitForStylesheets(doc: Document): Promise<void[]> {
  return Promise.all(
    [...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(
      (link) =>
        new Promise<void>((resolve) => {
          link.onload = () => resolve();
          link.onerror = () => resolve();
        }),
    ),
  );
}

/**
 * 지금 화면에 적용된 스타일을 iframe 으로 옮긴다. 같은 출처 스타일시트는 규칙을 <style> 로 그대로 복사한다.
 * <link> 를 복제해 다시 받으면, 탭을 연 뒤 새로 배포된 경우 해시가 바뀐 옛 CSS 파일이 없어
 * (SPA rewrite 로 index.html 을 받아) 스타일 없이 인쇄된다. 규칙을 읽을 수 없는 외부 시트(글꼴 CDN)만 link 로 복제한다
 */
function copyStyles(doc: Document) {
  for (const sheet of document.styleSheets) {
    let css: string | null = null;
    try {
      css = [...sheet.cssRules].map((rule) => rule.cssText).join("\n");
    } catch {
      css = null;
    }
    if (css !== null) {
      const style = doc.createElement("style");
      if (sheet.media.mediaText) style.media = sheet.media.mediaText;
      style.textContent = css;
      doc.head.appendChild(style);
    } else if (sheet.ownerNode instanceof HTMLLinkElement) {
      doc.head.appendChild(sheet.ownerNode.cloneNode(true));
    }
  }
}

/**
 * 요소 하나만 인쇄한다 (화면의 나머지는 제외).
 * 데스크톱은 숨은 iframe 에 복제해 인쇄하고, 모바일은 현재 문서에서 인쇄한다.
 * 브라우저 인쇄창에서 "PDF로 저장" 하면 title 이 파일명이 된다
 */
export async function printElement(
  content: HTMLElement,
  title: string,
): Promise<PrintResult> {
  const { userAgent } = navigator;
  if (IN_APP_BROWSER.test(userAgent)) return "unsupported";
  if (MOBILE_BROWSER.test(userAgent)) {
    if (typeof window.print !== "function") return "unsupported";
    printInPage(content, title);
    return "printed";
  }

  document.querySelector(`iframe[${FRAME_ATTRIBUTE}]`)?.remove();

  const frame = document.createElement("iframe");
  frame.setAttribute(FRAME_ATTRIBUTE, "");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) return "unsupported";

  doc.open();
  doc.write("<!doctype html><html><head></head><body></body></html>");
  doc.close();
  doc.title = title;
  copyStyles(doc);
  doc.body.appendChild(content.cloneNode(true));

  await waitForStylesheets(doc);
  await doc.fonts?.ready;

  win.addEventListener("afterprint", () => frame.remove(), { once: true });
  win.focus();
  win.print();
  return "printed";
}
