import { describe, expect, test } from "vitest";
import { saveActions } from "@/features/zutopia/attendance/share/save-actions";

describe("saveActions", () => {
  test("휴대폰(터치) + 공유 가능: 이미지 저장(공유 시트 → 사진)이 주, 파일 저장은 보조", () => {
    expect(saveActions({ canShare: true, touch: true })).toEqual([
      { kind: "share", label: "saveImage", primary: true },
      { kind: "download", label: "saveFile", primary: false },
    ]);
  });

  test("PC + 공유 가능: 이미지 저장이 주, 공유는 보조", () => {
    expect(saveActions({ canShare: true, touch: false })).toEqual([
      { kind: "download", label: "download", primary: true },
      { kind: "share", label: "share", primary: false },
    ]);
  });

  test("PC + 클립보드 복사 가능: 이미지 저장이 주, 복사는 보조", () => {
    expect(
      saveActions({ canShare: true, touch: false, canCopy: true }),
    ).toEqual([
      { kind: "download", label: "download", primary: true },
      { kind: "copy", label: "copy", primary: false },
    ]);
  });

  test("공유를 못 하면 저장 하나 — 휴대폰은 파일 앱으로 가니 파일 저장", () => {
    expect(saveActions({ canShare: false, touch: true })).toEqual([
      { kind: "download", label: "saveFile", primary: true },
    ]);
    expect(saveActions({ canShare: false, touch: false })).toEqual([
      { kind: "download", label: "download", primary: true },
    ]);
  });
});
