"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  SOFT_PRIMARY_BUTTON_CLASS,
  SOFT_BUTTON_CLASS,
} from "@/components/button-styles";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { ShareIcon } from "@/components/icons/ShareIcon";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { importableIds } from "@/features/zutopia/attendance/share-import";
import {
  backupFileName,
  parseBackup,
  serializeAttendance,
} from "@/features/zutopia/attendance/storage";
import {
  decodeAttendance,
  encodeAttendance,
  extractCode,
} from "@/features/zutopia/attendance/share-code";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { langSwitchHref } from "@/i18n/locales";
import { ATTENDANCE_PATH } from "@/features/zutopia/attendance/share/share-url";

/** 받은 기록이 어디서 왔는지 — 이름은 사전 attendance.share.sources. */
export type ImportSource = "link" | "file" | "pasted";

export interface PendingImport {
  ids: string[];
  source: ImportSource;
}

/**
 * 공유 · 불러오기 — 내 기록을 코드·링크·파일로 내보내고, 받은 코드·링크·
 * 백업 파일을 불러온다. 불러올 땐 지금 기록을 "바꾸기"와 "합치기" 중 고른다.
 * 공유 링크(#code=…)로 들어온 경우는 AttendanceView가 읽어 initialPending으로
 * 넘긴다(바로 확인을 띄운다). 모달(공유 · 불러오기) 안에 들어간다.
 */
export function SharePanel({
  units,
  attended,
  ready,
  onReplace,
  onImported,
  onPendingDone,
  initialPending = null,
}: {
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  ready: boolean;
  onReplace: (ids: string[]) => void;
  /** 불러오기를 마쳤을 때 — 바뀌기 전 기록과 알림 문구(페이지가 "되돌리기"를 띄운다). */
  onImported: (previous: string[], text: string) => void;
  /** 받은 기록 확인을 끝냈을 때(불러오기·취소 모두) */
  onPendingDone: () => void;
  initialPending?: PendingImport | null;
}) {
  const { lang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.share;
  const fileRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingImport | null>(initialPending);
  const [dragging, setDragging] = useState(false);
  const code = encodeAttendance(units, attended);

  const copy = async (value: string, done: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(done);
    } catch {
      setMessage(text.copyFailed);
    }
  };

  const shareLink = async () => {
    // 공유 링크도 지금 페이지 언어의 주소로(받는 사람이 같은 언어로 연다 — 다른 언어
    // 브라우저면 한국어 주소에서 자동 이동이 옮긴다).
    const link = `${window.location.origin}${langSwitchHref(ATTENDANCE_PATH, lang)}#code=${code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: text.shareTitle,
          url: link,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    await copy(link, text.linkCopied);
  };

  const importText = (value: string, source: ImportSource) => {
    const found = extractCode(value);
    const ids = found ? decodeAttendance(found, units) : null;
    if (ids) {
      setPending({ ids, source });
      return;
    }
    const backup = parseBackup(value);
    if (backup) {
      setPending({ ids: backup.attended, source });
      return;
    }
    setMessage(text.invalid);
  };

  const importFile = async (file: File) => {
    importText(await file.text(), "file");
  };

  const finishPending = () => {
    setPending(null);
    onPendingDone();
  };

  const apply = (mode: "replace" | "merge") => {
    if (!pending) return;
    const previous = [...attended];
    onReplace(mode === "replace" ? pending.ids : [...attended, ...pending.ids]);
    onImported(
      previous,
      mode === "replace"
        ? text.replaced(text.sources[pending.source])
        : text.merged(text.sources[pending.source]),
    );
    setMessage(null);
    setInput("");
    finishPending();
  };

  const backup = () => {
    const now = new Date();
    const blob = new Blob([serializeAttendance(attended, now)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = backupFileName(now);
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const matched = pending ? importableIds(pending.ids, units) : [];

  return (
    <div className="flex flex-col gap-5">
      {pending && (
        <div
          role="alertdialog"
          aria-label={text.importLabel}
          className="border-ztmy-magenta/40 bg-ztmy-magenta/10 rounded-card flex flex-col gap-3 border p-3"
        >
          {matched.length === 0 ? (
            <>
              <p className="text-sm text-white">
                {text.noMatch(text.sources[pending.source])}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={finishPending}
                  className={SOFT_BUTTON_CLASS}
                >
                  {t.common.close}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-white">
                {text.received(matched.length)}{" "}
                {attended.size > 0 ? text.askMerge : text.askLoad}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => apply("replace")}
                  className={cn(
                    SOFT_PRIMARY_BUTTON_CLASS,
                    "px-3.5 py-2 text-sm",
                  )}
                >
                  {attended.size > 0 ? text.replace : text.load}
                </button>
                {/* 내 기록이 없으면 바꾸기·더하기 결과가 같아 버튼 하나만 */}
                {attended.size > 0 && (
                  <button
                    type="button"
                    onClick={() => apply("merge")}
                    className={SOFT_BUTTON_CLASS}
                  >
                    {text.merge}
                  </button>
                )}
                <button
                  type="button"
                  onClick={finishPending}
                  className={SOFT_BUTTON_CLASS}
                >
                  {t.common.close}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* 내보내기 */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-white/70">{text.exportTitle}</p>
        <div className="flex gap-2">
          <input
            readOnly
            value={ready ? code : ""}
            aria-label={text.codeLabel}
            onFocus={(event) => event.target.select()}
            className="rounded-control h-10 min-w-0 flex-1 border border-white/15 bg-black/30 px-3 font-mono text-sm text-white/90"
          />
          <button
            type="button"
            disabled={!ready}
            onClick={() => copy(code, text.codeCopied)}
            className={SOFT_BUTTON_CLASS}
          >
            {text.copyCode}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={shareLink}
            className={SOFT_BUTTON_CLASS}
          >
            <ShareIcon className="size-4" />
            {text.shareLink}
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={backup}
            className={SOFT_BUTTON_CLASS}
          >
            <DownloadIcon className="size-4" />
            {text.saveBackup}
          </button>
        </div>
      </div>

      {/* 불러오기 */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-white/70">{text.importTitle}</p>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            importText(input, "pasted");
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={text.placeholder}
            aria-label={text.inputLabel}
            className="focus-visible:outline-ztmy-magenta rounded-control h-10 min-w-0 flex-1 border border-white/15 bg-black/30 px-3 text-sm text-white placeholder:text-white/35 focus-visible:outline-2"
          />
          <button
            type="submit"
            disabled={!ready || !input.trim()}
            className={SOFT_BUTTON_CLASS}
          >
            {text.importButton}
          </button>
        </form>
        <button
          type="button"
          disabled={!ready}
          onClick={() => fileRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) void importFile(file);
          }}
          className={cn(
            "rounded-control border border-dashed border-white/25 px-3 py-4 text-sm text-white/70 transition-colors hover:border-white/45 hover:text-white",
            dragging && "border-ztmy-magenta text-white",
          )}
        >
          {text.dropZone}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void importFile(file);
          }}
        />
      </div>

      {message && (
        <p role="status" className="text-sm text-white/70">
          {message}
        </p>
      )}
    </div>
  );
}
