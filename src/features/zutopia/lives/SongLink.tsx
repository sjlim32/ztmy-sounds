import { useI18n } from "@/i18n/I18nProvider";
import { livesDict } from "@/i18n/dictionaries/lives";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ThumbImage } from "@/components/ThumbImage";
import {
  stackedCovers,
  UNKNOWN_COVER_SRC,
} from "@/features/zutopia/lives/artwork";
import {
  formatDayShow,
  localizeShowLabel,
} from "@/features/zutopia/lives/shows";
import {
  LIVE_TAG_CLASS,
  LIVE_TAG_TONE,
} from "@/features/zutopia/lives/surface";
import { SetlistChangeLine } from "@/features/zutopia/lives/SetlistChangeLine";
import type { SetlistChangeNote } from "@/features/zutopia/lives/setlist-diff";
import { MicIcon } from "@/components/icons/MicIcon";
import { IconLinkButton } from "@/features/zutopia/components/IconLinkButton";

// 모든 줄이 같은 폭이라 제목 시작 위치도 맞는다. 모바일은 제목 자리를 넓히려고
// 두 자리 번호만 들어가는 폭으로 줄이고, "15-1"(투어 공통 세트리스트의 선택곡
// 자리)처럼 숫자 뒤에 붙는 게 있으면 "15" / "-1" 두 줄로 나눈다. PC는 "15-1"까지
// 한 줄에 들어가는 폭으로 고정.
const indexBadgeClass = cn(
  "w-5 shrink-0 font-mono text-xs whitespace-nowrap tabular-nums",
  "tablet:w-8",
);

const rowClass = cn(
  "flex w-full items-center gap-2 px-3 py-2.5",
  "text-sm",
  "tablet:gap-3 tablet:px-4 tablet:text-base",
);

function splitIndexLabel(label: string): [string, string] {
  const match = /^(\d+)(\D.*)$/.exec(label);
  return match ? [match[1], match[2]] : [label, ""];
}

/**
 * 세트리스트 트랙 한 줄 — 번호 + 제목 + (응원 가이드가 있으면) 우측 끝
 * 마이크 아이콘. song-db의 SongListView와 동일하게 행 자체는 텍스트이고,
 * 가이드 이동은 별도 아이콘 버튼으로 분리한다(Supabase setlists 스키마에
 * 곡별 영상 링크가 없어서, 가이드 링크가 유일한 후보다).
 * 앙코르 곡은 번호 흐름은 그대로 두고 ztmy-sun 톤 + ENCORE 태그로만 강조한다.
 * 선택곡(투어 공연일에만 있는 곡)은 앙코르와 겹쳐도 구분되도록 배경 대신
 * ztmy-sky 왼쪽 띠 + "선택곡" 태그로 강조한다.
 * 일차(dayNumber)가 지정된 곡은 "DAY 1"(분홍)·"DAY 2"(보라) 태그로 강조한다
 * (태그 모양은 surface.ts의 LIVE_TAG_CLASS — 가이드 중요도 배지와 같은 결).
 * 편곡 정보(arrange)·덧붙임 정보(info, "Short ver."·"Live debut")가 있으면 곡 제목
 * 아래에 흐린 글씨 한 줄로(여럿이면 " · "로 이어) 표시한다. 특별 편성(variation — short·
 * acoustic·jazz·spices 등)은 테두리 태그(LIVE_TAG_TONE.variation — 값 + " ver.", variationLabel,
 * 부가 정보라 색 없이) — 태블릿 이상은 제목 바로 뒤, 모바일은 곡 줄 맨 아래. 모바일은 제목·둘째
 * 줄을 자르지 않고 줄바꿈한다. info가
 * "Live debut"면 그 줄 대신 제목 앞에 마젠타 "[첫 공개]", "cover"가 들어가면 하늘색
 * "[커버송]".
 */
/** 코너 이름 → 버전 표기 — 값 그대로에 " ver."를 붙인다("スパイシーズ (spices) ver."). */
export function variationLabel(variation: string): string {
  return `${variation.trim()} ver.`;
}

/** 앙코르·선택곡 줄의 바탕 — 메들리는 여러 줄을 감싼 쪽(Setlist)에 한 번만 칠한다. */
export function songRowTint(encore: boolean, selected: boolean) {
  return cn(encore && "bg-ztmy-sun/5", selected && "bg-ztmy-sky/15");
}

export function SongLink({
  href,
  index,
  dayNumber,
  showLabel,
  arrange,
  info,
  cover = false,
  variation,
  unreleased = false,
  subtitle,
  encore = false,
  selected = false,
  wrapTitle = false,
  indexLabel,
  artwork,
  medleyPart,
  change = null,
  dense = false,
  children,
}: {
  href?: string | null;
  index: number;
  /** 번호 칸에 숫자 대신 보여줄 글자(투어 공통 세트리스트의 "15-1" 같은 자리). */
  indexLabel?: string;
  dayNumber?: number | null;
  /** 회차 이름 — 일차 태그에 이어 "DAY 1 昼の部" */
  showLabel?: string | null;
  arrange?: string | null;
  info?: string | null;
  /** 커버곡(남의 곡) — 제목 앞 [커버송](note.info에 "cover"가 있어도 같다) */
  cover?: boolean;
  /** 공연 속 코너 이름(note.variation) — 제목 아래 줄에 값 그대로 + " ver." */
  variation?: string | null;
  /** 미공개곡이면 "미공개" 태그 */
  unreleased?: boolean;
  /** 제목 아래 둘째 줄("한국어 · 영어", song-title.ts). 편곡 정보는 그 아래에 온다. */
  subtitle?: string | null;
  encore?: boolean;
  selected?: boolean;
  /** 제목을 한 줄로 자르지 않고 여러 줄로(투어 공통 세트리스트의 선택곡 후보 목록). */
  wrapTitle?: boolean;
  /**
   * 곡 커버(번호 옆 작은 정사각형). null이면 물음표 그림(커버곡·커버 없음), 여러 장이면
   * 같은 칸 안에 겹쳐서(선택곡 자리), 주지 않으면(undefined) 칸 자체를 두지 않는다.
   */
  artwork?: string | null | (string | null)[];
  /**
   * 메들리 묶음의 한 줄 — "head"는 번호·태그가 있는 머리, "song"은 그 아래 곡 줄(번호와
   * 일차·선택곡·ENCORE 태그 없이). 바탕은 묶음을 감싼 쪽이 칠한다.
   */
  medleyPart?: "head" | "song";
  /** 투어 세트리스트의 다른 판과 달라졌으면 제목 아래 변동 줄 */
  change?: SetlistChangeNote | null;
  /**
   * 촘촘한 줄(투어 상세 — 한 화면에 많이) — 두 줄(제목·둘째 줄)과 커버는 그대로, 위아래
   * 여백만 4px로 줄인다.
   */
  dense?: boolean;
  children: ReactNode;
}) {
  const number = indexLabel ?? String(index).padStart(2, "0");
  // "15-1" → ["15", "-1"]. 뒤에 붙는 게 없으면 suffix는 빈 문자열.
  const [numberHead, numberSuffix] = splitIndexLabel(number);
  const { lang, t } = useI18n({ lives: livesDict });
  const text = t.lives.setlist;
  const dayLabel = formatDayShow(dayNumber, localizeShowLabel(showLabel, lang));
  // note.info가 "Live debut"면 제목 앞 [첫 공개]로 보여 주고 아래 줄에선 뺀다.
  const isLiveDebut = !!info && /^live debut\.?$/i.test(info.trim());
  // note.info에 "cover"가 들어가면 커버곡 — 제목 앞 [커버송], 아래 줄에선 뺀다.
  const isCover = cover || (!!info && /cover/i.test(info));
  const extraInfo = isLiveDebut || (info && /cover/i.test(info)) ? null : info;

  return (
    <div
      className={cn(
        rowClass,
        encore || selected ? "text-white" : "text-white/90",
        // 선택된 곡은 한쪽 막대 대신 행 전체를 옅게 칠한다
        !medleyPart && songRowTint(encore, selected),
        medleyPart === "head" && "pb-1",
        medleyPart === "song" && "py-1.5",
        // 촘촘한 줄은 메들리 곡 줄까지 위아래 4px로 맞춘다.
        dense && "py-1",
      )}
    >
      <span
        className={cn(
          indexBadgeClass,
          encore && "text-ztmy-sun font-bold",
          selected && !encore && "text-ztmy-sky font-bold",
          !encore && !selected && "text-white/45",
        )}
      >
        {numberSuffix ? (
          <>
            {numberHead}
            {/* 모바일은 줄바꿈해서 번호 칸 폭을 그대로 둔다. */}
            <br className="tablet:hidden" />
            {numberSuffix}
          </>
        ) : (
          number
        )}
      </span>
      {/* 340px 미만 화면은 제목 자리가 모자라 커버를 숨긴다(번호·제목·태그만). */}
      {artwork !== undefined && (
        <span className="max-narrow:hidden contents">
          <Artwork artwork={artwork} />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        {/* 제목 줄 — 태블릿 이상은 제목 바로 뒤에 특별 편성(short·acoustic·jazz…)을 테두리 태그로
        (실제 제목과 구분, 부가 정보라 색 없이), 한 줄 — 제목이 길면 제목만 말줄임. 모바일은 제목을
        자르지 않고 줄바꿈하고, 편성 태그는 곡 줄 맨 아래에. */}
        <span
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
            !wrapTitle && "tablet:flex-nowrap",
          )}
        >
          <span
            className={cn(
              "min-w-0 break-keep",
              !wrapTitle && "tablet:truncate",
            )}
          >
            {isCover && (
              <span className="text-ztmy-sky mr-1.5 text-sm font-bold whitespace-nowrap">
                {text.cover}
              </span>
            )}
            {isLiveDebut && (
              <span className="text-ztmy-magenta mr-1.5 text-sm font-bold whitespace-nowrap">
                {text.firstReveal}
              </span>
            )}
            {children}
          </span>
          {variation && (
            <VariationTag
              variation={variation}
              className={cn("hidden", "tablet:inline-flex")}
            />
          )}
        </span>
        {/* 원제 · 영어, 덧붙임 줄 — 모바일은 줄바꿈, 태블릿 이상은 한 줄(넘치면 말줄임). */}
        {subtitle && (
          <span
            className={cn(
              "text-sm break-keep text-white/70",
              "tablet:truncate",
            )}
          >
            {subtitle}
          </span>
        )}
        {(arrange || extraInfo) && (
          <span
            className={cn(
              "text-sm break-keep text-white/55",
              "tablet:truncate",
            )}
          >
            {[arrange, extraInfo].filter(Boolean).join(" · ")}
          </span>
        )}
        {change && <SetlistChangeLine change={change} />}
        {/* 모바일은 특별 편성 태그를 맨 아래 줄에 — 제목 옆에 두면 제목 줄바꿈과 섞인다. */}
        {variation && (
          <VariationTag
            variation={variation}
            className={cn("mt-1 self-start", "tablet:hidden")}
          />
        )}
      </div>
      {unreleased && (
        <span className={cn(LIVE_TAG_CLASS, LIVE_TAG_TONE.unreleased)}>
          {text.unreleased}
        </span>
      )}
      {dayLabel && medleyPart !== "song" && (
        <span
          className={cn(
            LIVE_TAG_CLASS,
            LIVE_TAG_TONE.day[
              ((dayNumber ?? 1) - 1) % LIVE_TAG_TONE.day.length
            ],
          )}
        >
          {dayLabel}
        </span>
      )}
      {selected && medleyPart !== "song" && (
        <span className={cn(LIVE_TAG_CLASS, LIVE_TAG_TONE.selected)}>
          {text.selected}
        </span>
      )}
      {encore && medleyPart !== "song" && (
        <span
          className={cn(LIVE_TAG_CLASS, LIVE_TAG_TONE.encore, "tracking-wide")}
        >
          ENCORE
        </span>
      )}
      {/* 응원 가이드가 없는 줄도 버튼 폭(28px)만큼 비워 둔다 — 그래야 선택곡·
      일차·ENCORE 배지가 줄마다 같은 자리에 선다. */}
      {href ? (
        <IconLinkButton
          href={href}
          icon={MicIcon}
          label={text.toGuide}
          tone="guide"
        />
      ) : (
        <span aria-hidden className="h-7 w-7 shrink-0" />
      )}
    </div>
  );
}

/** 특별 편성 테두리 태그("short ver.") — 태블릿 이상은 제목 옆, 모바일은 곡 줄 맨 아래. */
function VariationTag({
  variation,
  className,
}: {
  variation: string;
  className?: string;
}) {
  const { t } = useI18n({ lives: livesDict });
  return (
    <span
      className={cn(
        LIVE_TAG_CLASS,
        LIVE_TAG_TONE.variation,
        "max-w-full truncate",
        className,
      )}
    >
      <span className="sr-only">{t.lives.setlist.special}</span>
      {variationLabel(variation)}
    </span>
  );
}

// 물음표 그림(커버 없음)은 점선 테두리로 "자리만 있는 그림"임을 드러낸다.
// 테두리는 어둡고 흐리게 — 그림보다 앞에 나서지 않게.
const UNKNOWN_COVER_BORDER = "border border-dashed border-white/20";

/**
 * 번호 옆 곡 커버 칸 — 다른 줄과 같은 크기(32px, 태블릿 이상 36px)라 제목 위치가
 * 맞는다. 한 장이면 칸을 꽉 채우고, 여러 장(선택곡 자리)이면 같은 칸 안에서 작게
 * 줄여 오른쪽 아래로 조금씩 밀어 겹친다(앞 장이 위). 곡 목록과 같은 폭(44)으로 받아
 * 같은 변환 파일을 함께 쓴다.
 */
function Artwork({ artwork }: { artwork: string | null | (string | null)[] }) {
  const covers = Array.isArray(artwork)
    ? stackedCovers(artwork)
    : [artwork ?? UNKNOWN_COVER_SRC];
  if (covers.length === 1)
    return (
      <ThumbImage
        src={covers[0]}
        displayWidth={44}
        className={cn(
          "rounded-card size-8 shrink-0 object-cover",
          "tablet:size-9",
          covers[0] === UNKNOWN_COVER_SRC && UNKNOWN_COVER_BORDER,
        )}
      />
    );
  // 2장이면 2/3 크기로 대각선 두 칸, 3장이면 3/5 크기로 세 칸.
  const step = covers.length === 2 ? 33.34 : 20;
  const size = covers.length === 2 ? 66.66 : 60;
  return (
    <span
      aria-hidden
      className={cn("relative size-8 shrink-0", "tablet:size-9")}
    >
      {covers.map((cover, index) => (
        <ThumbImage
          key={cover}
          src={cover}
          displayWidth={44}
          className={cn(
            "rounded-card absolute object-cover",
            cover === UNKNOWN_COVER_SRC
              ? UNKNOWN_COVER_BORDER
              : "ring-1 ring-black/60",
          )}
          style={{
            width: `${size}%`,
            height: `${size}%`,
            left: `${step * index}%`,
            top: `${step * index}%`,
            zIndex: covers.length - index,
          }}
        />
      ))}
    </span>
  );
}
