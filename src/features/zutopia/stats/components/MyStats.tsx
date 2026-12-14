"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ThumbImage } from "@/components/ThumbImage";
import { cn } from "@/lib/utils";
import { FOCUS_RING, LINK_BUTTON_CLASS } from "@/components/button-styles";
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import { useAttendedUnits } from "@/features/zutopia/attendance/useAttendedUnits";
import { useI18n } from "@/i18n/I18nProvider";
import { statsDict } from "@/i18n/dictionaries/stats";
import { localizedHref, type Lang } from "@/i18n/locales";
import { summarizeMine, type MyStatSong, type MyStatsData } from "../my-stats";
import { statsMeJsonPath } from "../types";

const ATTENDANCE_HREF = "/zutopia/attendance";

// 처음 필요할 때 언어마다 한 번 받는다(실패하면 다음에 다시).
const dataPromises = new Map<Lang, Promise<MyStatsData>>();
function loadData(lang: Lang) {
  const cached = dataPromises.get(lang);
  if (cached) return cached;
  const promise = fetch(statsMeJsonPath(lang))
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<MyStatsData>;
    })
    .catch((error: unknown) => {
      dataPromises.delete(lang);
      throw error;
    });
  dataPromises.set(lang, promise);
  return promise;
}

/**
 * 통계 페이지의 "내 기록" — 참전 기록에서 체크한 공연으로 다녀온 공연일, 라이브로
 * 들은 곡, 내가 들은 희귀곡(발매 후 참가율이 낮은 곡), 아직 못 들은 인기곡(참가율이
 * 높은 곡)을 보여 준다. 체크가 없으면 참전 기록으로 가는 한 줄만. 체크는 이
 * 브라우저에만 있어서 정적 HTML 단계(ready false)에선 그리지 않는다.
 */
export function MyStats() {
  const { lang, t } = useI18n({ stats: statsDict });
  const text = t.stats.mine;
  const attendanceHref = localizedHref(ATTENDANCE_HREF, lang);
  const { ready, attended } = useAttendedUnits();
  const [data, setData] = useState<MyStatsData | null>(null);
  const [failed, setFailed] = useState(false);
  const hasChecks = ready && attended.size > 0;

  useEffect(() => {
    if (!hasChecks || data || failed) return;
    let cancelled = false;
    loadData(lang).then(
      (loaded) => !cancelled && setData(loaded),
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [hasChecks, data, failed, lang]);

  if (!ready) return null;
  if (!hasChecks)
    return (
      // 안내 한 줄은 카드 없이(카드 최소화) — 배경 위에서 읽히게 글자 그림자.
      <p className="drop-shadow-legible-sm flex flex-wrap items-center justify-between gap-3 text-sm text-white/75">
        {text.prompt}
        <Link href={attendanceHref} className={LINK_BUTTON_CLASS}>
          {text.check}
        </Link>
      </p>
    );

  return (
    <section
      aria-labelledby="my-stats-title"
      className={cn(
        "flex flex-col gap-4 p-4",
        "tablet:p-5",
        ZUTOPIA_SURFACE_CLASS,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="my-stats-title"
          className="tablet:text-lg text-base font-semibold text-white"
        >
          {text.title}
        </h2>
        <Link href={attendanceHref} className={LINK_BUTTON_CLASS}>
          {text.edit}
        </Link>
      </header>

      {failed ? (
        <p role="status" className="text-sm text-white/60">
          {text.loadFailed}{" "}
          <button
            type="button"
            onClick={() => setFailed(false)}
            className={cn(
              "rounded-control text-white underline decoration-white/40 underline-offset-4",
              FOCUS_RING,
            )}
          >
            {t.stats.view.retry}
          </button>
        </p>
      ) : !data ? (
        <p role="status" className="text-sm text-white/55">
          {t.stats.view.loading}
        </p>
      ) : (
        <MySummaryView data={data} attended={attended} />
      )}
    </section>
  );
}

function MySummaryView({
  data,
  attended,
}: {
  data: MyStatsData;
  attended: ReadonlySet<string>;
}) {
  const { lang, t } = useI18n({ stats: statsDict });
  const text = t.stats.mine;
  const summary = summarizeMine(data, attended, lang);
  const ratio = summary.total ? summary.heard / summary.total : 0;
  return (
    <div className="flex flex-col gap-5">
      <dl className="tablet:grid-cols-2 grid grid-cols-1 gap-4">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-white/60">{text.attended}</dt>
          <dd className="text-2xl font-semibold text-white tabular-nums">
            {text.attendedValue(summary.attended)}
          </dd>
          {summary.known < summary.attended && (
            <dd className="text-sm break-keep text-white/55">
              {summary.known > 0
                ? text.unknownSome(summary.attended - summary.known)
                : text.unknownAll}
            </dd>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-white/60">{text.heard}</dt>
          <dd className="text-2xl font-semibold text-white tabular-nums">
            {summary.heard}
            <span className="text-base text-white/55">
              {" "}
              {text.heardTotal(summary.total)}
            </span>
          </dd>
          <dd
            aria-hidden
            className="bg-ztmy-pink/20 rounded-tag mt-1 h-2 overflow-hidden"
          >
            <span
              className="bg-ztmy-pink rounded-tag block h-full"
              style={{ width: `${Math.round(ratio * 100)}%` }}
            />
          </dd>
        </div>
      </dl>

      <div className="tablet:grid-cols-2 grid grid-cols-1 gap-5">
        <SongList
          title={text.rare}
          empty={text.needKnown}
          songs={summary.rare}
          value={(song) =>
            text.rarePlays(
              song.rate == null ? null : Math.round(song.rate * 100),
              song.played,
            )
          }
        />
        <SongList
          title={text.missed}
          empty={summary.known > 0 ? text.missedNone : text.needKnown}
          songs={summary.missed}
          value={(song) => text.missedRate(Math.round(song.rate! * 100))}
          note={
            summary.known > 0 && summary.known < summary.attended
              ? text.missedMaybe(summary.attended - summary.known)
              : null
          }
        />
      </div>
    </div>
  );
}

function SongList({
  title,
  empty,
  songs,
  value,
  note = null,
}: {
  title: string;
  empty: string;
  songs: MyStatSong[];
  value: (song: MyStatSong) => string;
  /** 목록 아래 안내 한 줄 */
  note?: string | null;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-white/80">{title}</h3>
      {songs.length === 0 ? (
        <p className="text-sm text-white/50">{empty}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {songs.map((song) => (
            <li key={song.id} className="flex items-center gap-3 text-sm">
              {song.image ? (
                <ThumbImage
                  src={song.image}
                  displayWidth={32}
                  className="rounded-card size-8 shrink-0 bg-black/40 object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="rounded-card size-8 shrink-0 bg-white/5"
                />
              )}
              <Link
                href={song.href}
                className={cn(
                  "rounded-control min-w-0 flex-1 truncate text-white/85 transition-colors hover:text-white hover:underline hover:decoration-white/40 hover:underline-offset-4",
                  FOCUS_RING,
                )}
              >
                {song.name}
              </Link>
              <span className="shrink-0 text-white/60 tabular-nums">
                {value(song)}
              </span>
            </li>
          ))}
        </ol>
      )}
      {note && <p className="text-sm break-keep text-white/50">{note}</p>}
    </div>
  );
}
