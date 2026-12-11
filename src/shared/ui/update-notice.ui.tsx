/** 이번 버전(package.json 의 version)에서 바뀐 내용. 버전을 올릴 때 함께 바꾼다 */
const UPDATES = [
  "안드로이드 핸드폰에서 PDF 저장이 안 되는 문제를 수정했습니다.",
  "번역자 주소 입력칸이 추가되었습니다.",
];

/** 메인 화면의 버전 업데이트 안내 */
export function UpdateNotice() {
  return (
    <section
      aria-label="버전 업데이트"
      className="border-paper-200 bg-paper-50 text-ink-600 rounded-lg border px-4 py-3 text-xs leading-relaxed"
    >
      <p className="text-ink-900 mb-1 font-medium">
        버전 업데이트 (v{__APP_VERSION__})
      </p>
      <ol className="list-decimal space-y-0.5 pl-4">
        {UPDATES.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
    </section>
  );
}
