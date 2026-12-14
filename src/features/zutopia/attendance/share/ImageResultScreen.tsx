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
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { AttendanceSummary } from "@/features/zutopia/attendance/summarize";
import {
  NICKNAME_MAX_LENGTH,
  useNickname,
} from "@/features/zutopia/attendance/useNickname";
import { pickShareLayout } from "./layout";
import { saveActions } from "./save-actions";
import { ShareImage } from "./ShareImage";
import { imageFileName, makesOnEnter, type ImageFormat } from "./image-format";
import { CanvasBlockedError, captureImage } from "./capture";
import { buildReceipt, type ReceiptLang } from "./receipt/receipt-data";
import { ReceiptImage } from "./receipt/ReceiptImage";
import { RECEIPT_THEMES, type ReceiptTheme } from "./receipt/receipt-theme";
import { attendancePageUrl, defaultReceiptLang } from "./share-url";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { LANG_LABEL } from "@/i18n/locales";

// 영수증 언어 이름은 각 언어로(페이지 언어와 상관없이 같다).
const LANG_OPTIONS: { value: ReceiptLang; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "ko", label: LANG_LABEL.ko },
  { value: "ja", label: LANG_LABEL.ja },
];

interface Result {
  blob: Blob;
  url: string;
  format: ImageFormat;
}

/** 만들 때 쓴 값 — 바뀌면 "다시 만들기"를 켠다. */
interface MadeWith {
  nickname: string;
  lang: ReceiptLang;
  theme: ReceiptTheme;
}

/**
 * ③ 완성 화면 — 정사각형은 들어오면 바로 한 번 만들고(화면 밖에 그려 PNG), 영수증은
 * 언어·색(라이트·다크)·닉네임을 먼저 고른 뒤 "이미지 만들기"로 만든다(makesOnEnter). 만들면 미리보기 +
 * 저장·공유·복사를 띄운다. 닉네임·(영수증이면) 언어·색을 바꾸면 "다시 만들기"가 켜진다
 * (입력할 때마다 만들지 않는다 — 한 번에 1~2초). 만드는 동안 입력은 잠근다(그리는
 * 중인 그림과 캡처가 어긋나지 않게).
 */
export function ImageResultScreen({
  format,
  summary,
  units,
  attended,
  firstUnitIds,
}: {
  format: ImageFormat;
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [nickname, setNickname] = useNickname();
  const { lang: pageLang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.image;
  // 영수증 언어 기본값은 페이지 언어(한국어 페이지는 EN)
  const [lang, setLang] = useState<ReceiptLang>(() =>
    defaultReceiptLang(pageLang),
  );
  const [theme, setTheme] = useState<ReceiptTheme>(RECEIPT_THEMES[0]);
  const [createdAt, setCreatedAt] = useState<Date | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [madeWith, setMadeWith] = useState<MadeWith | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rendering = createdAt !== null;
  const layout = pickShareLayout(summary.heard.length);
  const receipt = useMemo(
    () => buildReceipt({ units, attended, summary, firstUnitIds, lang }),
    [units, attended, summary, firstUnitIds, lang],
  );
  const dirty =
    madeWith !== null &&
    (madeWith.nickname !== nickname ||
      (format === "receipt" &&
        (madeWith.lang !== lang || madeWith.theme !== theme)));

  // 만드는 도중 화면을 떠나면 결과를 버린다(만든 그림 메모리가 새지 않게).
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 결과를 바꾸거나 화면을 떠나면 만든 그림의 메모리를 돌려준다.
  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const make = async () => {
    setError(null);
    setCreatedAt(new Date());
    const used = { nickname, lang, theme };
    // 화면 밖 이미지가 그려지고 레이아웃/스타일 계산이 끝날 때까지 두 프레임 기다린다.
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    try {
      const node = nodeRef.current;
      if (!node) throw new Error("image node missing");
      const blob = await captureImage(node, format);
      if (!mountedRef.current) return;
      setResult({ blob, url: URL.createObjectURL(blob), format });
      setMadeWith(used);
    } catch (error) {
      if (mountedRef.current)
        setError(
          error instanceof CanvasBlockedError
            ? text.failedBlocked
            : text.failed,
        );
    } finally {
      if (mountedRef.current) setCreatedAt(null);
    }
  };

  // 들어오면 한 번 만든다(개발 모드에서 effect가 두 번 돌아도 한 번만). 영수증은 버튼으로.
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current || !makesOnEnter(format)) return;
    startedRef.current = true;
    void make();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 들어올 때 한 번만
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      {result ? (
        <ResultView result={result} />
      ) : (
        (rendering || error || makesOnEnter(format)) && (
          <div
            className={cn(
              "flex aspect-square items-center justify-center p-6 text-center text-sm break-keep text-white/70",
              ZUTOPIA_SURFACE_CLASS,
            )}
          >
            {error ?? text.making}
          </div>
        )
      )}

      <div className={cn("flex flex-col gap-3 p-4", ZUTOPIA_SURFACE_CLASS)}>
        {format === "receipt" && (
          <div
            role="group"
            aria-labelledby="receipt-lang-label"
            className="flex flex-col gap-1.5"
          >
            <span id="receipt-lang-label" className="text-sm text-white/70">
              {text.receiptLang}
            </span>
            <div className="flex gap-1.5">
              {LANG_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={lang === option.value}
                  disabled={rendering}
                  onClick={() => setLang(option.value)}
                  className={cn(
                    lang === option.value
                      ? SOFT_PRIMARY_BUTTON_CLASS
                      : SOFT_BUTTON_CLASS,
                    "flex-1",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {format === "receipt" && (
          <div
            role="group"
            aria-labelledby="receipt-theme-label"
            className="flex flex-col gap-1.5"
          >
            <span id="receipt-theme-label" className="text-sm text-white/70">
              {text.receiptTheme}
            </span>
            <div className="flex gap-1.5">
              {RECEIPT_THEMES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={theme === option}
                  disabled={rendering}
                  onClick={() => setTheme(option)}
                  className={cn(
                    theme === option
                      ? SOFT_PRIMARY_BUTTON_CLASS
                      : SOFT_BUTTON_CLASS,
                    "flex-1",
                  )}
                >
                  {text.receiptThemes[option]}
                </button>
              ))}
            </div>
          </div>
        )}
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-white/70">{text.nickname}</span>
          <input
            type="text"
            value={nickname}
            maxLength={NICKNAME_MAX_LENGTH}
            disabled={rendering}
            onChange={(event) => setNickname(event.target.value)}
            placeholder={text.nicknamePlaceholder}
            className="focus-visible:outline-ztmy-magenta rounded-control h-11 border border-white/15 bg-black/30 px-3 text-base text-white placeholder:text-white/35 focus-visible:outline-2 disabled:opacity-60"
          />
        </label>
        <p className="text-sm text-white/60">
          {format === "receipt"
            ? text.nicknameReceiptNote
            : text.titlePreview(text.title(nickname.trim()))}
        </p>
        {result || makesOnEnter(format) ? (
          <button
            type="button"
            onClick={make}
            disabled={rendering || (!dirty && !error)}
            className={cn(SOFT_BUTTON_CLASS, "w-full justify-center")}
          >
            {rendering ? text.making : text.remake}
          </button>
        ) : (
          // 영수증 첫 만들기 — 언어·닉네임을 고른 뒤 누른다(주 동작이라 채운 버튼).
          <button
            type="button"
            onClick={make}
            disabled={rendering}
            className={cn(
              SOFT_PRIMARY_BUTTON_CLASS,
              "w-full justify-center px-4 py-2.5 text-sm",
            )}
          >
            {rendering ? text.making : text.make}
          </button>
        )}
        {error && result && (
          <p role="alert" className="text-sm text-white/70">
            {error}
          </p>
        )}
      </div>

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
                theme={theme}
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

/** 완성 이미지 — 미리보기 + 저장·공유·복사. */
function ResultView({ result }: { result: Result }) {
  const { lang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.image;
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
      await navigator.share({
        files: [file],
        text: text.shareText(attendancePageUrl(lang)),
      });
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
        // 영수증은 세로로 길다 — 이미지 비율대로, 상자 안에서 스크롤
        <div className="rounded-card max-h-[70vh] overflow-y-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt={text.receiptAlt}
            className="h-auto w-full"
          />
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={result.url}
          alt={text.squareAlt}
          className="rounded-card aspect-square w-full object-contain"
        />
      )}
      {touch && (
        <p className="text-sm text-white/60">
          {canShare ? text.saveHintShare : text.saveHintNoShare}
        </p>
      )}
      {/* 휴대폰은 "이미지 저장"(공유 시트 → 사진 앱)이 주 버튼·"파일 저장"(내려받기 → 파일 앱)이 보조, PC는 "저장"(내려받기) 또는 "복사" — saveActions. */}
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
            {action.kind === "copy" && copied
              ? text.copied
              : text.actions[action.label]}
          </button>
        ))}
      </div>
    </div>
  );
}
