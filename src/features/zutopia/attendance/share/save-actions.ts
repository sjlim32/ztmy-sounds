export interface SaveAction {
  kind: "share" | "download" | "copy";
  /**
   * 버튼 이름 — 사전 attendance.image.actions[label]. 휴대폰은 하는 일이 아니라 저장되는
   * 곳으로 부른다: 공유 시트("이미지 저장" → 사진 앱)는 "이미지 저장", 내려받기(iOS는
   * '파일' 앱의 다운로드 폴더로 간다)는 "파일 저장".
   */
  label: "share" | "download" | "copy" | "saveImage" | "saveFile";
  primary: boolean;
}

/**
 * 완성 이미지의 저장 버튼 구성. 휴대폰(터치)에서는 공유 시트가 "사진에 저장"으로
 * 가는 가장 쉬운 길이라 주 버튼(내려받기는 iOS에서 '파일' 앱으로 간다). PC에서는
 * 클립보드 복사 또는 파일 내려받기가 주된 사용 방식이다(OS 공유 창은 거의 쓰이지 않음).
 * 공유/복사를 지원하지 않는 브라우저는 내려받기 하나.
 */
export function saveActions({
  canShare,
  touch,
  canCopy = false,
}: {
  canShare: boolean;
  touch: boolean;
  canCopy?: boolean;
}): SaveAction[] {
  if (touch) {
    const saveFile: SaveAction = {
      kind: "download",
      label: "saveFile",
      primary: !canShare,
    };
    if (!canShare) return [saveFile];
    return [{ kind: "share", label: "saveImage", primary: true }, saveFile];
  }

  // PC: 클립보드 복사가 되면 (저장 + 복사), 안 되고 공유만 되면 (저장 + 공유), 둘 다 없으면 (저장)
  const download: SaveAction = {
    kind: "download",
    label: "download",
    primary: true,
  };
  if (canCopy)
    return [download, { kind: "copy", label: "copy", primary: false }];
  if (canShare)
    return [download, { kind: "share", label: "share", primary: false }];
  return [download];
}
