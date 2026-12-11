"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import {
  SOFT_PRIMARY_BUTTON_CLASS,
  SOFT_BUTTON_CLASS,
} from "@/components/button-styles";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { ShareIcon } from "@/components/icons/ShareIcon";
import { CopyIcon } from "@/components/icons/CopyIcon";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { AttendanceSummary } from "@/features/zutopia/attendance/summarize";
import {
  NICKNAME_MAX_LENGTH,
  useNickname,
} from "@/features/zutopia/attendance/useNickname";
import { pickShareLayout, SHARE_PIXEL_RATIO, SHARE_SIZE } from "./layout";
import { buildFontEmbedCss } from "./font-embed";
import { saveActions } from "./save-actions";
import { ShareImage } from "./ShareImage";
import { canMakeImage, imageFileName, type ImageFormat } from "./image-format";
import { useImageFormat } from "./useImageFormat";
import { buildReceipt, type ReceiptLang } from "./receipt/receipt-data";
import { ReceiptImage, RECEIPT_WIDTH } from "./receipt/ReceiptImage";

const FORMAT_OPTIONS: { value: ImageFormat; label: string }[] = [
  { value: "square", label: "정사각형" },
  { value: "receipt", label: "영수증" },
];
const LANG_OPTIONS: { value: ReceiptLang; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "ko", label: "한국어" },
  { value: "ja", label: "日本語" },
];
/** 영수증 글꼴 — 쓰인 글자의 조각을 캡처 전에 확실히 받는다. */
const RECEIPT_FONTS = ["ReceiptPixel", "ReceiptHangul"];
const SHARE_TEXT =
  "나의 ZUTOMAYO 라이브 참전 기록 #ずとまよ #즛토마요\nhttps://ztmy-sounds.fans/zutopia/attendance";

/** 화면 밖 이미지 안의 그림(로고·커버)이 다 받아질 때까지 기다린다(최대 4초). */
async function waitForImages(node: HTMLElement, timeoutMs = 4000) {
  const waitAll = Promise.all(
    [...node.querySelectorAll("img")].map((img) =>
      img.complete && img.naturalWidth > 0
        ? Promise.resolve()
        : img.decode().catch(() => undefined),
    ),
  );
  await Promise.race([
    waitAll,
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

interface Result {
  blob: Blob;
  url: string;
  format: ImageFormat;
}

/** 두세 칸 토글(aria-pressed 버튼 묶음) */
function Toggle<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  /** 만드는 동안 잠근다(형식·언어가 바뀌면 그리는 중인 그림과 캡처 크기가 어긋난다) */
  disabled?: boolean;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            value === option.value
              ? SOFT_PRIMARY_BUTTON_CLASS
              : SOFT_BUTTON_CLASS,
            "flex-1",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * 이미지 만들기 모달의 내용 — 닉네임 입력 → 만들기 → 같은 모달 안에서 완성
 * 이미지 미리보기 + 저장·공유·다시 만들기. 형식은 정사각형(1080 배치 → 2160×2160)과
 * 영수증(폭 RECEIPT_WIDTH, 높이는 내용만큼, EN/한국어/日本語) 두 가지. 만드는 동안만
 * 화면 밖에 그려 PNG로 만든다.
 */
export function ImageMaker({
  summary,
  units,
  attended,
  firstUnitIds,
}: {
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [nickname, setNickname] = useNickname();
  const [createdAt, setCreatedAt] = useState<Date | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rendering = createdAt !== null;
  const layout = pickShareLayout(summary.heard.length);
  const [format, chooseFormat] = useImageFormat();
  const [lang, setLang] = useState<ReceiptLang>("en");
  const makeable = canMakeImage(format, {
    attendedCount: summary.attendedCount,
    heardCount: summary.heard.length,
  });
  const receipt = useMemo(
    () => buildReceipt({ units, attended, summary, firstUnitIds, lang }),
    [units, attended, summary, firstUnitIds, lang],
  );
  // 만드는 도중 창이 닫히면 결과를 버린다(만든 그림 메모리가 새지 않게).
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 결과를 버리거나 모달을 닫으면 만든 그림의 메모리를 돌려준다.
  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const make = async () => {
    setError(null);
    setCreatedAt(new Date());
    // 화면 밖 이미지가 그려지고 레이아웃/스타일 계산이 완료될 때까지 두 프레임 기다린다.
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    try {
      const node = nodeRef.current;
      if (!node) throw new Error("image node missing");
      if (format === "receipt")
        await Promise.all(
          RECEIPT_FONTS.map((family) =>
            document.fonts.load(`24px "${family}"`, node.textContent ?? ""),
          ),
        );
      await document.fonts.ready;
      await waitForImages(node);
      // 라이브러리는 누를 때 불러온다(페이지 첫 로딩에 싣지 않게).
      const [{ toBlob }, fontEmbedCSS] = await Promise.all([
        import("html-to-image"),
        buildFontEmbedCss(node),
      ]);
      const receiptMode = format === "receipt";
      const blob = await toBlob(node, {
        // 영수증은 높이가 내용만큼 — 그려진 노드의 실제 높이로 잰다.
        width: receiptMode ? RECEIPT_WIDTH : SHARE_SIZE,
        height: receiptMode ? node.offsetHeight : SHARE_SIZE,
        pixelRatio: SHARE_PIXEL_RATIO,
        // 필요한 글꼴 서브셋만(안 넘기면 글꼴 파일 수백 개, 약 10MB를 받는다).
        fontEmbedCSS,
      });
      if (!blob) throw new Error("empty image");
      if (!mountedRef.current) return;
      setResult({ blob, url: URL.createObjectURL(blob), format });
    } catch {
      if (mountedRef.current)
        setError("이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      if (mountedRef.current) setCreatedAt(null);
    }
  };

  if (result) {
    return <ResultView result={result} onRemake={() => setResult(null)} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <Toggle
        label="이미지 형식"
        options={FORMAT_OPTIONS}
        value={format}
        onChange={chooseFormat}
        disabled={rendering}
      />
      {format === "receipt" && (
        <Toggle
          label="영수증 언어"
          options={LANG_OPTIONS}
          value={lang}
          onChange={setLang}
          disabled={rendering}
        />
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-white/70">닉네임</span>
        <input
          type="text"
          value={nickname}
          maxLength={NICKNAME_MAX_LENGTH}
          onChange={(event) => setNickname(event.target.value)}
          placeholder="나의"
          className="focus-visible:outline-ztmy-magenta rounded-control h-11 border border-white/15 bg-black/30 px-3 text-base text-white placeholder:text-white/35 focus-visible:outline-2"
        />
      </label>
      <p className="text-sm text-white/60">
        {format === "receipt" ? (
          "닉네임은 NAME 줄에 들어가요(비우면 생략)"
        ) : (
          <>
            제목: {nickname.trim() ? `${nickname.trim()}의` : "나의"} ZUTOMAYO
            라이브 참전 기록
          </>
        )}
      </p>
      <button
        type="button"
        onClick={make}
        disabled={rendering || !makeable}
        className={cn(
          SOFT_PRIMARY_BUTTON_CLASS,
          "w-full px-4 py-3 text-base disabled:opacity-50",
        )}
      >
        {rendering ? "이미지 만드는 중…" : "이미지 만들기"}
      </button>
      {!makeable && format === "square" && summary.attendedCount > 0 && (
        <p className="text-sm text-white/60">
          체크한 공연의 세트리스트가 아직 없어 정사각형은 만들 수 없어요.
          영수증은 만들 수 있어요.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-white/70">
          {error}
        </p>
      )}

      {createdAt &&
        createPortal(
          // 화면 밖에 그린다 — 캡처는 안쪽 이미지 요소만 하므로 위치 값은
          // 결과에 영향이 없다.
          <div aria-hidden style={{ position: "fixed", left: -100000, top: 0 }}>
            {format === "receipt" ? (
              <ReceiptImage
                ref={nodeRef}
                receipt={receipt}
                lang={lang}
                nickname={nickname}
                createdAt={createdAt}
              />
            ) : (
              <ShareImage
                ref={nodeRef}
                summary={summary}
                layout={layout}
                nickname={nickname}
                createdAt={createdAt}
              />
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

/** 이미지 생성 완료 — 미리보기 + 저장·공유·다시 만들기. */
function ResultView({
  result,
  onRemake,
}: {
  result: Result;
  onRemake: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const fileName = imageFileName(result.format);
  const file = new File([result.blob], fileName, { type: "image/png" });
  const canShare =
    typeof navigator !== "undefined" &&
    !!navigator.canShare?.({ files: [file] });
  const canCopy =
    typeof navigator !== "undefined" &&
    typeof ClipboardItem !== "undefined" &&
    !!navigator.clipboard?.write;
  // 터치가 주 입력인 기기(휴대폰·태블릿) — 결과 화면은 브라우저에서만 그려진다.
  const touch =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;
  const actions = saveActions({ canShare, touch, canCopy });

  const download = () => {
    const link = document.createElement("a");
    link.href = result.url;
    link.download = fileName;
    link.click();
  };

  const share = async () => {
    try {
      await navigator.share({ files: [file], text: SHARE_TEXT });
    } catch {
      // 공유 시트를 닫았거나 막힌 경우 — 그대로 둔다(저장 버튼이 있다).
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ [result.blob.type]: result.blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 복사 권한 제한 등으로 실패 시 다운로드로 유도할 수 있도록 동작 유지
    }
  };

  const handleAction = (kind: (typeof actions)[number]["kind"]) => {
    if (kind === "share") return share();
    if (kind === "copy") return copy();
    return download();
  };

  const renderIcon = (kind: (typeof actions)[number]["kind"]) => {
    if (kind === "share") return <ShareIcon className="size-4" />;
    if (kind === "copy") return <CopyIcon className="size-4" />;
    return <DownloadIcon className="size-4" />;
  };

  return (
    <div className="flex flex-col gap-3">
      {result.format === "receipt" ? (
        // 영수증은 세로로 길다 — 이미지 비율대로, 창 안에서 스크롤
        <div className="rounded-card max-h-[60vh] overflow-y-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt="참전 기록 영수증 이미지"
            className="h-auto w-full"
          />
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={result.url}
          alt="참전 기록 이미지"
          className="rounded-card aspect-square w-full object-contain"
        />
      )}
      {touch && (
        <p className="text-sm text-white/60">
          {canShare
            ? "사진 앱에 넣으려면 공유 → “이미지 저장”을 누르거나, 이미지를 길게 눌러 저장하세요."
            : "인앱 브라우저나 일부 환경에서는 저장이 제한될 수 있어요. 이미지를 길게 눌러 사진에 저장하세요."}
        </p>
      )}
      {/* 휴대폰은 "공유"(공유 시트 → 사진에 저장)가 주 버튼, PC는 "저장"(내려받기) 또는 "복사" — saveActions. */}
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <button
            key={action.kind}
            type="button"
            onClick={() => handleAction(action.kind)}
            className={
              action.primary
                ? cn(
                    SOFT_PRIMARY_BUTTON_CLASS,
                    "px-4 py-2.5 text-sm",
                    actions.length === 1 && "col-span-2",
                  )
                : cn(SOFT_BUTTON_CLASS, "justify-center")
            }
          >
            {renderIcon(action.kind)}
            {action.kind === "copy" && copied ? "복사됨!" : action.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onRemake}
          className={cn(SOFT_BUTTON_CLASS, "col-span-2 justify-center")}
        >
          닉네임 바꿔서 다시 만들기
        </button>
      </div>
    </div>
  );
}
