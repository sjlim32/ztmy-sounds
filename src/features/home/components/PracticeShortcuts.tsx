"use client";

import { memo, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLastSongId } from "@/features/guide/lib/last-song";
import { useMounted } from "@/lib/use-mounted";
import { LIST_ITEM_CLASS, NAV_BUTTON_CLASS } from "@/components/button-styles";
import { PlayIcon } from "@/components/icons/PlayIcon";
import { ThumbImage } from "@/components/ThumbImage";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";

export interface PracticeSong {
  id: string;
  title: string;
  /** 제목 아래 원제 — 일본어·영어는 title이 이미 원제라 null */
  jpTitle: string | null;
  /** 곡/앨범 DB의 커버(곡 커버, 없으면 첫 앨범 커버). DB에 없는 곡이면 null. */
  cover: string | null;
  essential: boolean;
}

const CHIP_CLASS = cn(NAV_BUTTON_CLASS, "h-8 shrink-0 px-3 text-sm");

// 이어서 연습하기 칸 높이 — CoverRow(커버 40px + 위아래 여백 6px ×2)와 같은 52px.
const CONTINUE_SLOT_CLASS = "h-13";

/**
 * 홈에서 곡 목록을 거치지 않고 바로 연습을 시작하는 바로가기 — 마지막으로
 * 연 곡(이어서)과 필수 숙지 곡.
 * 둘은 따로 묶어 구분한다.
 * - chips(모바일): 한 줄 가로 스크롤 — [이어서 칩] | 필수 숙지 [곡 칩…].
 * - list(태블릿 이상): 반투명 흐림 카드 안에 "이어서 연습하기" / "필수 숙지 곡"
 *   묶음, 각 곡은 앨범 커버 + 제목을 세로 한 줄로.
 *
 * memo: 홈이 카운트다운 때문에 매초 다시 그려지는데, songs는 서버에서 받은
 * 값이라 참조가 안 바뀐다.
 */
function PracticeShortcutsComponent({
  songs,
  layout,
  className,
}: {
  songs: PracticeSong[];
  layout: "chips" | "list";
  className?: string;
}) {
  const { t } = useI18n({ home: homeDict });
  const text = t.home.practice;
  const lastSongId = useLastSongId();
  const isMounted = useMounted();
  const lastSong = songs.find((song) => song.id === lastSongId);
  // 이어서 연습하기와 필수 숙지 곡은 따로 묶는다 — 같은 곡이어도 필수 숙지
  // 목록에선 빼지 않는다.
  const essentialSongs = songs.filter((song) => song.essential);

  if (layout === "list") {
    return (
      <section
        aria-label={text.label}
        className={cn(
          "rounded-card shadow-float flex w-64 flex-col gap-1 border border-white/15 bg-black/45 p-2 backdrop-blur-md",
          // 화면 높이가 모자라면 카드가 줄어들고 카드 안 전체(묶음 제목 포함)가
          // 스크롤된다. 곡이 두 줄쯤은 보이도록 최소 높이를 둔다.
          "min-h-36 overflow-y-auto overscroll-contain",
          "scrollbar-thin [scrollbar-color:rgba(255,255,255,0.3)_transparent]",
          className,
        )}
      >
        {/* 이어서 연습할 곡은 브라우저 저장값이라 빌드된 HTML엔 없다. 자리를
        항상 잡아 두지 않으면 하이드레이션 뒤 이 줄이 끼어들며 카드가 커지고,
        세로 가운데 정렬된 오른쪽 열 전체(메뉴 포함)가 위로 밀린다. 그래서
        같은 높이의 칸을 늘 두고, 하이드레이션 전엔 비워 두고(invisible), 연 곡이
        없으면 안내 문구를 넣는다. */}
        <GroupLabel>{text.continue}</GroupLabel>
        {!isMounted ? (
          <div aria-hidden className={CONTINUE_SLOT_CLASS} />
        ) : lastSong ? (
          <CoverRow song={lastSong} isContinue />
        ) : (
          <p
            className={cn(
              CONTINUE_SLOT_CLASS,
              "flex items-center px-2 text-sm leading-snug text-white/50",
            )}
          >
            {text.continueEmpty}
          </p>
        )}
        <div aria-hidden className="mx-2 my-1 h-px bg-white/10" />
        <GroupLabel>{text.essential}</GroupLabel>
        <ul className="flex flex-col">
          {essentialSongs.map((song) => (
            <li key={song.id}>
              <CoverRow song={song} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    // 화면 오른쪽 가장자리까지 스크롤되도록 바깥 여백만큼 넓힌다. 스크롤바를
    // 숨겨서 옆에 칩이 더 있다는 걸 오른쪽 끝 2rem 흐림(mask)으로 알린다 — 끝
    // 여백도 2rem(pr-8)이라 끝까지 밀면 흐린 자리엔 빈 여백만 남아 마지막 칩은
    // 또렷하다(스크롤 위치를 따로 추적하지 않아도 된다).
    <ul
      className={cn(
        "-mr-4 flex min-w-0 scrollbar-none items-center gap-1.5 overflow-x-auto pr-8",
        "[mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)]",
        className,
      )}
    >
      {lastSong && (
        <>
          <li className="shrink-0">
            <Link
              href={`/guide/${lastSong.id}`}
              className={cn(
                CHIP_CLASS,
                "border-ztmy-magenta/60 bg-ztmy-magenta/15 hover:border-ztmy-magenta",
              )}
            >
              <PlayIcon className="text-ztmy-magenta h-3 w-3" />
              <span className="text-white/60">{text.continueChip}</span>
              {lastSong.title}
            </Link>
          </li>
          <li aria-hidden className="mx-1 h-5 w-px shrink-0 bg-white/25" />
        </>
      )}
      {/* 묶음 이름이라 목록 항목으로 세지 않는다(화면 읽기에서 곡 수가 하나 늘지 않게). */}
      <li
        role="none"
        className="drop-shadow-legible mr-0.5 shrink-0 text-sm font-medium text-white/70"
      >
        {text.essentialChip}
      </li>
      {essentialSongs.map((song) => (
        <li key={song.id} className="shrink-0">
          <Link href={`/guide/${song.id}`} className={CHIP_CLASS}>
            {song.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const PracticeShortcuts = memo(PracticeShortcutsComponent);

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-2 pt-1 pb-0.5 text-sm font-semibold text-white/80">
      {children}
    </p>
  );
}

function CoverRow({
  song,
  isContinue = false,
}: {
  song: PracticeSong;
  isContinue?: boolean;
}) {
  return (
    <Link
      href={`/guide/${song.id}`}
      className={cn(
        LIST_ITEM_CLASS,
        "flex items-center gap-3 px-2 py-1.5",
        isContinue && "bg-ztmy-magenta/15 hover:bg-ztmy-magenta/25",
      )}
    >
      <span className="relative shrink-0">
        {song.cover ? (
          <ThumbImage
            src={song.cover}
            displayWidth={40}
            className="rounded-card shadow-thumb h-10 w-10 object-cover"
          />
        ) : (
          <span className="rounded-card block h-10 w-10 bg-white/10" />
        )}
        {isContinue && (
          <span className="bg-ztmy-magenta absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full ring-2 ring-black/60">
            <PlayIcon className="h-2.5 w-2.5 text-white" />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-semibold text-white">
          {song.title}
        </span>
        {song.jpTitle && (
          <span className="font-mkpop truncate text-xs text-white/55">
            {song.jpTitle}
          </span>
        )}
      </span>
    </Link>
  );
}
