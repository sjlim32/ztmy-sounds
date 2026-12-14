"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SOFT_PRIMARY_BUTTON_CLASS } from "@/components/button-styles";
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { AttendanceSummary } from "@/features/zutopia/attendance/summarize";
import { useNickname } from "@/features/zutopia/attendance/useNickname";
import { pickShareLayout, SHARE_SIZE } from "./layout";
import { ShareImage } from "./ShareImage";
import { canMakeImage, type ImageFormat } from "./image-format";
import { buildReceipt } from "./receipt/receipt-data";
import { ReceiptImage, RECEIPT_WIDTH } from "./receipt/ReceiptImage";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { defaultReceiptLang } from "./share-url";

/**
 * 원래 크기(nativeWidth)로 그린 이미지를 상자 폭에 맞게 줄여 보여 준다. 상자는
 * 정사각형이고 넘치는 아래쪽(영수증)은 잘라 흐리게 끊는다. PNG는 만들지 않는다.
 */
function ScaledPreview({
  nativeWidth,
  fade,
  children,
}: {
  nativeWidth: number;
  fade?: boolean;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale(entry.contentRect.width / nativeWidth),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [nativeWidth]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="rounded-card relative aspect-square w-full overflow-hidden bg-black/40"
    >
      {scale > 0 && (
        // absolute — 원래 폭(1080·600)이 레이아웃 폭에 잡히면 모바일에서 칸이 그만큼 늘어난다.
        <div
          className="absolute top-0 left-0"
          style={{
            width: nativeWidth,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
      )}
      {fade && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-white" />
      )}
    </div>
  );
}

/**
 * ② 형식 고르기 — 정사각형 카드·영수증을 내 기록으로 그린 미리보기와 각 "이미지
 * 만들기". 처음 흐름에서 왔을 때만 "홈페이지에서 보기"(목록 화면)도 보인다.
 */
export function ImageChooser({
  summary,
  units,
  attended,
  firstUnitIds,
  showSiteOption,
  onChoose,
  onViewSite,
}: {
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
  showSiteOption: boolean;
  onChoose: (format: ImageFormat) => void;
  onViewSite: () => void;
}) {
  const { lang: pageLang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.image;
  // 미리보기 영수증도 페이지 언어 기본값으로(③의 첫 그림과 같게)
  const receiptLang = defaultReceiptLang(pageLang);
  const [nickname] = useNickname();
  const [createdAt] = useState(() => new Date());
  const receipt = useMemo(
    () =>
      buildReceipt({
        units,
        attended,
        summary,
        firstUnitIds,
        lang: receiptLang,
      }),
    [units, attended, summary, firstUnitIds, receiptLang],
  );
  const counts = {
    attendedCount: summary.attendedCount,
    heardCount: summary.heard.length,
  };
  const cards: {
    format: ImageFormat;
    title: string;
    preview: ReactNode;
  }[] = [
    {
      format: "square",
      title: t.attendance.screens.makeSquare,
      preview: (
        <ScaledPreview nativeWidth={SHARE_SIZE}>
          <ShareImage
            summary={summary}
            layout={pickShareLayout(summary.heard.length)}
            nickname={nickname}
            createdAt={createdAt}
          />
        </ScaledPreview>
      ),
    },
    {
      format: "receipt",
      title: t.attendance.screens.makeReceipt,
      preview: (
        <ScaledPreview nativeWidth={RECEIPT_WIDTH} fade>
          <ReceiptImage
            receipt={receipt}
            lang={receiptLang}
            nickname={nickname}
            createdAt={createdAt}
          />
        </ScaledPreview>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-white">{text.choose}</h2>
      <div className="tablet:grid-cols-2 grid grid-cols-1 gap-4">
        {cards.map((card) => {
          const makeable = canMakeImage(card.format, counts);
          return (
            <section
              key={card.format}
              aria-label={card.title}
              className={cn(
                "flex min-w-0 flex-col gap-3 p-4",
                ZUTOPIA_SURFACE_CLASS,
              )}
            >
              {card.preview}
              <h3 className="text-base font-bold text-white">{card.title}</h3>
              <button
                type="button"
                disabled={!makeable}
                onClick={() => onChoose(card.format)}
                className={cn(SOFT_PRIMARY_BUTTON_CLASS, "w-full py-2.5")}
              >
                {text.make}
              </button>
              {!makeable && (
                <p className="text-sm text-white/60">{text.squareNeedsSongs}</p>
              )}
            </section>
          );
        })}
      </div>
      {showSiteOption && (
        <button
          type="button"
          onClick={onViewSite}
          className="rounded-control self-center text-sm text-white/80 underline decoration-white/35 underline-offset-4 hover:text-white"
        >
          {text.viewSite}
        </button>
      )}
    </div>
  );
}
