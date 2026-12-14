"use client";

import { useState, type ReactNode } from "react";
import { ThumbImage } from "@/components/ThumbImage";
import { cn } from "@/lib/utils";
import { ZoomableImageGroup } from "@/components/ZoomableImageGroup";
import { Setlist, type SetlistSlot } from "@/features/zutopia/lives/Setlist";
import { SectionHeader } from "@/components/SectionHeader";
import { TourSpanTicket } from "@/features/zutopia/lives/TourDateTicket";
import {
  formatDayShow,
  localizeShowLabel,
} from "@/features/zutopia/lives/shows";
import { displayCity } from "@/features/zutopia/lives/region";
import { setlistTitles } from "@/features/zutopia/song-db/song-title";
import { useI18n } from "@/i18n/I18nProvider";
import { livesDict } from "@/i18n/dictionaries/lives";
import { formatLongDate } from "@/i18n/format";
import type { Lang } from "@/i18n/locales";
import { venueText } from "@/features/zutopia/place-names";
import { setlistSongCount } from "@/features/zutopia/lives/medley";
import {
  diffSetlistVersions,
  type SetlistChangeNote,
} from "@/features/zutopia/lives/setlist-diff";
import { FOCUS_RING } from "@/components/button-styles";
import type {
  LiveSetlistEntry,
  TourDateEntry,
  TourSetlistVersion,
} from "@/features/zutopia/lives/types";

/**
 * 투어 공통 세트리스트 — 투어 상세(TourOverview)에 펼친 채로 한 번만. 카드 밖 제목 줄
 * (SectionHeader "투어 세트리스트 · n곡") 아래에 toolbar(판 탭), 카드 안엔 맨 위 ticket
 * (투어 상세 — 기간·공연·지역 보딩 티켓 띠, TourSpanTicket)과 목록.
 * 공연일마다 다른 곡이 들어가는 번호엔 "선택곡" 줄을 끼워, 그 자리에 실제로 들어간
 * 곡들(공연일 전체에서 모음)을 보여준다. 공통 곡이 없는 투어면 그리지 않는다. changes는
 * 다른 판과 달라진 곡(도장).
 */
export function TourCommonSetlist({
  entries,
  dates,
  title: titleProp,
  toolbar = null,
  ticket = null,
  changes,
}: {
  entries: LiveSetlistEntry[];
  dates: TourDateEntry[];
  /** 제목 줄 문구 — 이틀 이상 단독 공연 상세는 "세트리스트 한 눈에 보기" */
  title?: string;
  toolbar?: ReactNode;
  /** 카드 맨 위(목록 위)에 두는 것 — 투어 상세의 보딩 티켓 띠 */
  ticket?: ReactNode;
  changes?: SetlistChangeNote[];
}) {
  const { lang, t } = useI18n({ lives: livesDict });
  if (entries.length === 0) return null;
  const title = titleProp ?? t.lives.setlist.tour;
  const slots = collectSelectedSlots(entries, dates, lang);
  return (
    <section className="flex w-full flex-col gap-3">
      <SectionHeader
        title={title}
        meta={t.lives.setlist.songCount(
          setlistSongCount(entries) + slots.length,
        )}
      />
      {toolbar}
      <Setlist
        entries={entries}
        slots={slots}
        changes={changes}
        toolbar={ticket}
        showHeading={false}
        dense
      />
    </section>
  );
}

/**
 * 투어 공통 세트리스트를 판(tour_setlist_versions)마다 — 판이 하나면 하나, 둘 이상이면
 * 제목 줄 아래에 밑줄 탭(판 이름)을 두고 고른 판의 세트리스트를 보여 준다. 카드 맨 위엔
 * 그 판을 따른 공연일의 기간·공연 횟수·지역 보딩 티켓 띠(TourSpanTicket — 판 하나면 투어 전체). 이름은 판에 적은 이름(label), 없으면
 * versionName의 기본 이름(전반기·후반기). 고른 판은 selectedVersionId·onSelectVersion으로
 * 밖에서 쥘 수 있다(TourOverview — 날짜를 골라 이 구역이 빠졌다 돌아와도 탭 유지), 없으면
 * 자체 상태. 선택곡 자리는 그 판을 따른 공연일로만 모은다. 달라진 곡은 해당 곡 제목 아래
 * 도장으로 — 그 판에 있는 곡에만. 뒤 판은 앞 판과 비교해 추가·순서 변경, 첫 판은 다음 판과
 * 비교해 제거·순서 변경. 옆에 시기("후반기부터", "전반기 13번 → 후반기 17번").
 */
export function TourSetlistVersions({
  versions,
  dates,
  selectedVersionId,
  onSelectVersion,
  title,
}: {
  versions: TourSetlistVersion[];
  dates: TourDateEntry[];
  selectedVersionId?: string | null;
  onSelectVersion?: (id: string) => void;
  /** 제목 줄 문구(기본 "투어 세트리스트") */
  title?: string;
}) {
  const { lang, t } = useI18n({ lives: livesDict });
  const [ownSelectedId, setOwnSelectedId] = useState(versions[0]?.id ?? null);
  const selectedId =
    selectedVersionId !== undefined ? selectedVersionId : ownSelectedId;
  const setSelectedId = onSelectVersion ?? setOwnSelectedId;
  const selected =
    versions.find((version) => version.id === selectedId) ?? versions[0];
  if (!selected) return null;
  if (versions.length === 1)
    return (
      <TourCommonSetlist
        entries={selected.entries}
        dates={dates}
        title={title}
        ticket={<TourSpanTicket dates={dates} />}
      />
    );

  // 바로 앞 판과 비교하고, 앞 판이 없는 첫 판은 다음 판에서 무엇이 바뀌는지 알려 준다.
  const selectedIndex = versions.indexOf(selected);
  const previous = versions[selectedIndex - 1];
  const next = versions[selectedIndex + 1];
  const nameOf = (version: TourSetlistVersion) =>
    version.label ??
    t.lives.setlist.periodName(versions.indexOf(version), versions.length);
  const changes = previous
    ? diffSetlistVersions(selected.entries, previous.entries, {
        earlierName: nameOf(previous),
        laterName: nameOf(selected),
        lang,
      })
    : diffSetlistVersions(selected.entries, next.entries, {
        earlierName: nameOf(selected),
        laterName: nameOf(next),
        compareWithNext: true,
        lang,
      });

  const versionDates = dates.filter((date) => date.versionId === selected.id);
  const tabs = (
    <div
      role="group"
      aria-label={t.lives.setlist.periodPicker}
      className="flex flex-wrap gap-x-5 border-b border-white/10"
    >
      {versions.map((version) => {
        const active = version.id === selected.id;
        return (
          <button
            key={version.id}
            type="button"
            aria-pressed={active}
            onClick={() => setSelectedId(version.id)}
            className={cn(
              "-mb-px border-b-2 py-1.5 text-sm font-semibold transition-colors",
              "tablet:text-base",
              FOCUS_RING,
              active
                ? "border-ztmy-pink text-white"
                : "border-transparent text-white/55 hover:text-white",
            )}
          >
            {nameOf(version)}
          </button>
        );
      })}
    </div>
  );

  return (
    <TourCommonSetlist
      entries={selected.entries}
      dates={versionDates}
      title={title}
      toolbar={tabs}
      ticket={<TourSpanTicket dates={versionDates} />}
      changes={changes}
    />
  );
}

// 공연일들의 선택곡을 투어 공통 세트리스트의 "선택곡 자리"별로 모은다. 곡마다
// 불린 곳(도시 + 일차)을 함께 모으고, 같은 곡·같은 곳은 한 번만, 처음 나온
// 순서대로.
//
// 자리는 공연일 번호가 아니라 "그날 그때까지 부른 공통 곡 중 가장 큰 번호 뒤"로 정한다 —
// 공통 곡이 공연일마다 다른 번호로 불리면(예: INTENSE 홍콩에선 잔기가 14번)
// 번호만으로는 앞뒤가 틀어진다. 신베이의 저혈볼트는 미러튠(13) 뒤라 14번 자리,
// 홍콩의 거짓이 아니야는 잔기(15) 뒤라 15번 다음 자리가 된다.
// 표시 번호: 그 공통 곡과 다음 공통 곡 사이에 빈 번호가 있으면 그 번호, 없으면
// "15-1"처럼 앞 공통 곡 번호에 순번을 붙인다(빈 번호가 다 차면 마지막 빈 번호에).
export function collectSelectedSlots(
  common: LiveSetlistEntry[],
  dates: TourDateEntry[],
  lang: Lang = "ko",
): SetlistSlot[] {
  const commonNumberBySong = new Map(
    common.map((entry) => [entry.songId, entry.trackNumber]),
  );
  const commonNumbers = [...new Set(common.map((e) => e.trackNumber))].sort(
    (a, b) => a - b,
  );
  // anchor(앞 공통 곡 번호, 맨 앞이면 0) 뒤 자리의 정렬 위치·표시 번호.
  // 그 곡의 공연일 번호가 anchor와 다음 공통 곡 사이의 빈 번호이고 아직 안
  // 쓰였으면 그 번호(서울 둘째날 Ham 9번 → 9번), 아니면 남은 빈 번호 중 첫 번째,
  // 빈 번호가 다 차면 "15-1"처럼 anchor(빈 번호가 있었으면 마지막 빈 번호)에 순번을 붙인다.
  const positionOf = (anchor: number, own: number, used: Set<number>) => {
    const next = commonNumbers.find((n) => n > anchor) ?? Infinity;
    const gaps: number[] = [];
    for (let n = anchor + 1; n < next && n <= anchor + 50; n++) gaps.push(n);
    const free = gaps.filter((n) => !used.has(n));
    const number = free.includes(own) ? own : free[0];
    if (number != null) {
      used.add(number);
      return { trackNumber: number, label: String(number).padStart(2, "0") };
    }
    // 빈 번호가 있었는데 다 찼으면 마지막 빈 번호 뒤(빈 2칸에 3곡 → "08-1") — anchor에
    // 붙이면 앞 빈 번호들보다 먼저 정렬된다.
    const base = gaps.at(-1) ?? anchor;
    let extra = 1;
    while (used.has(base + extra / 100)) extra += 1;
    used.add(base + extra / 100);
    return {
      trackNumber: base + extra / 100,
      label: `${String(base).padStart(2, "0")}-${extra}`,
    };
  };

  const slots = new Map<string, SetlistSlot>();
  for (const date of dates) {
    // 일차(첫째날·둘째날)마다 따로 — 같은 자리에 날마다 다른 곡이 들어간다.
    const days = new Set(date.setlist.map((e) => String(e.dayNumber ?? "all")));
    for (const day of days) {
      const ordered = date.setlist
        .filter((e) => e.dayNumber == null || String(e.dayNumber) === day)
        .sort(
          (a, b) =>
            Number(a.isEncore) - Number(b.isEncore) ||
            a.trackNumber - b.trackNumber,
        );
      let anchor = 0;
      const used = new Set<number>();
      for (const entry of ordered) {
        const commonNumber = commonNumberBySong.get(entry.songId);
        if (!entry.isSelected && commonNumber != null) {
          // 그날까지 부른 공통 곡 중 가장 큰 번호 — 공통 곡 둘이 날마다 순서만
          // 바뀌어도(aipega-okinawa DAY 2: 7번 곡 → 6번 곡) 뒤의 선택곡이 앞 자리로
          // 끌려가지 않게 바로 앞 곡이 아니라 최댓값을 기준으로 한다.
          anchor = Math.max(anchor, commonNumber);
          continue;
        }
        if (!entry.isSelected) continue;
        // 날마다 같은 선택곡(일차 없음)은 "all"에서 한 번만, 날짜별 선택곡은 그날에서.
        if (day === "all" ? entry.dayNumber != null : entry.dayNumber == null)
          continue;
        const { trackNumber, label } = positionOf(
          anchor,
          entry.trackNumber,
          used,
        );
        const slot = slots.get(label) ?? {
          trackNumber,
          label,
          isEncore: entry.isEncore,
          songs: [],
        };
        slots.set(label, slot);
        // 곡 이름 — ko 한국어 제목, ja·en은 세트리스트 첫 줄(원제·영어)
        const songTitle =
          lang === "ko" ? entry.titleKo : setlistTitles(entry, lang).primary;
        let song = slot.songs.find((item) => item.title === songTitle);
        if (!song) {
          song = {
            title: songTitle,
            places: [],
            unreleased: entry.unreleased,
            cover: entry.cover,
          };
          slot.songs.push(song);
        }
        const dayShow = formatDayShow(
          entry.dayNumber,
          localizeShowLabel(entry.showLabel, lang),
        );
        const city = displayCity(date.city, date.cityOriginal, lang);
        const place = dayShow ? `${city} ${dayShow}` : city;
        if (!song.places.includes(place)) song.places.push(place);
      }
    }
  }
  return [...slots.values()];
}

/**
 * 공연일 하나의 포스터·이미지·세트리스트 — 아코디언 펼침(TourDatePanel)과 투어 상세의
 * 그날 세트리스트(TourOverview 왼쪽 패널·모바일 시트)가 같이 쓴다. 감싸는 면 없이.
 * thumbnails면 포스터도 크게 두지 않고 다른 그림과 같은 작은 썸네일 줄 맨 앞에(눌러서
 * 크게) — 세트리스트가 바로 보이게.
 */
export function TourDatePanelBody({
  date,
  thumbnails = false,
  heading = true,
  dense = false,
}: {
  date: TourDateEntry;
  thumbnails?: boolean;
  /** false면 세트리스트 제목 줄("SETLIST · n songs") 없이 — 제목은 밖(SectionHeader·시트 머리) */
  heading?: boolean;
  /** 촘촘한 세트리스트(커버 없이 — 투어 상세) */
  dense?: boolean;
}) {
  const { lang, t } = useI18n({ lives: livesDict });
  const text = t.lives.detail;
  // 그림 설명 — "2023년 4월 20일 일본무도관 (…)", ja·en은 그 언어 날짜 + 원어 공연장
  const name =
    lang === "ko"
      ? `${date.date} ${date.venue}`
      : `${formatLongDate(date.startDate, lang)} ${venueText(date.venue, lang)}`;
  const showIcon =
    !!date.iconImageUrl &&
    date.iconImageUrl !== date.posterImageUrl &&
    !date.additionalImageUrls.includes(date.iconImageUrl);
  const images = [
    ...(thumbnails && date.posterImageUrl
      ? [{ src: date.posterImageUrl, alt: text.posterAlt(name) }]
      : []),
    ...(showIcon && date.iconImageUrl
      ? [
          {
            src: date.iconImageUrl,
            alt: text.iconAlt(name),
          },
        ]
      : []),
    ...date.additionalImageUrls.map((url, i) => ({
      src: url,
      alt: text.extraAlt(name, i + 1),
    })),
  ];

  return (
    <>
      {!thumbnails && date.posterImageUrl && (
        // 화면 폭별로 줄인 포스터(srcset) — 원본보다 큰 후보는 원본 크기로 온다.
        <ThumbImage
          src={date.posterImageUrl}
          displayWidth={800}
          sizes={"(max-width: 49.99rem) 100vw, 800px"}
          alt={text.posterAlt(name)}
          loading="lazy"
          className="rounded-card max-h-[50vh] max-w-full self-center object-contain"
        />
      )}
      {images.length > 0 && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-2",
            // 썸네일 줄(투어 상세 카드 안)은 목록 줄과 같은 안쪽 여백으로
            thumbnails
              ? "tablet:px-4 justify-start px-3 pt-3"
              : "justify-center",
          )}
        >
          <ZoomableImageGroup
            images={images}
            thumbnailWidth={72}
            thumbnailHeight={72}
          />
        </div>
      )}
      {date.setlist.length > 0 ? (
        <Setlist
          entries={date.setlist}
          plain
          showHeading={heading}
          dense={dense}
        />
      ) : (
        <p
          className={cn(
            "text-sm text-white/50",
            "tablet:text-base",
            thumbnails && "tablet:px-4 px-3 py-3",
          )}
        >
          {t.lives.setlist.comingSoon}
        </p>
      )}
    </>
  );
}
