import "@/fonts/receipt/receipt-fonts.css";
import { forwardRef, type CSSProperties } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { attendancePageUrl } from "../share-url";
import {
  barcodeBars,
  formatIssuedAt,
  splitHangul,
  type Receipt,
  type ReceiptLang,
} from "./receipt-data";
import { RECEIPT_LABELS } from "./receipt-labels";
import { MOJI_FAREWELL, MOJI_TITLE, type MojiLine } from "./ztmy-moji-paths";
import { receiptPalette, type ReceiptTheme } from "./receipt-theme";

/** 영수증 폭(CSS px) — 저장은 ×SHARE_PIXEL_RATIO(1200px 폭), 높이는 내용만큼. */
export const RECEIPT_WIDTH = 600;

const PAD_X = 36;
/** 픽셀 글꼴(12px 격자)이 흐려지지 않게 글자 크기는 12의 배수만 쓴다. */
const BODY_PX = 24;
const ZIGZAG_HEIGHT = 12;
const ZIGZAG_TEETH = 30;
/** ⑥ 도장 지름(테두리 포함 140) + 간격 */
const STAMP_SPACE = 152;

const row: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 16,
};
/** 줄바꿈 허용 칸 — 긴 제목이 잘리지 않고 다음 줄로 */
const wrap: CSSProperties = { flex: 1, minWidth: 0, overflowWrap: "anywhere" };

/**
 * 글자 — 한글이 이어진 부분만 픽셀 한 칸(1/12em) 내린다. Galmuri 한글은 기준선 위에
 * 서고(0~11칸) PixelMplus 한자·가나는 기준선 아래로 내려와서(-1.4~10.6칸), 그대로 두면
 * "결제 成仏"처럼 섞인 줄에서 한글이 떠 보인다.
 */
function Txt({ children }: { children: string }) {
  return splitHangul(children).map((part, index) =>
    part.hangul ? (
      <span key={index} style={{ position: "relative", top: "0.0833em" }}>
        {part.text}
      </span>
    ) : (
      part.text
    ),
  );
}

function Divider({ color }: { color: string }) {
  return <div style={{ borderTop: `2px dashed ${color}`, margin: "20px 0" }} />;
}

function Line({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div style={row}>
      <span style={wrap}>
        <Txt>{label}</Txt>
      </span>
      <span style={{ color, whiteSpace: "pre" }}>
        <Txt>{String(value)}</Txt>
      </span>
    </div>
  );
}

/** 즛토마요 문자 한 줄(글꼴 대신 path) */
function Moji({
  line,
  height,
  color,
}: {
  line: MojiLine;
  height: number;
  color: string;
}) {
  return (
    <svg
      viewBox={`0 ${-line.ascender} ${line.width} ${line.upem}`}
      height={height}
      width={(height * line.width) / line.upem}
      style={{ display: "block", margin: "0 auto" }}
      aria-hidden
    >
      <g transform="scale(1,-1)" fill={color}>
        {line.glyphs.map((glyph, index) => (
          <path key={index} transform={`translate(${glyph.x} 0)`} d={glyph.d} />
        ))}
      </g>
    </svg>
  );
}

/** ⑥ 성불 도장 — 보라 원 테두리, 살짝 기울임 */
function Stamp({
  paid,
  total,
  color,
}: {
  paid: number;
  total: number;
  color: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        right: 0,
        top: "50%",
        width: 132,
        height: 132,
        borderRadius: "50%",
        border: `4px solid ${color}`,
        color,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: "translateY(-50%) rotate(-12deg)",
        opacity: 0.9,
        lineHeight: 1.2,
      }}
    >
      <span style={{ fontSize: 36 }}>成仏</span>
      <span style={{ fontSize: BODY_PX }}>
        {paid}/{total}
      </span>
    </div>
  );
}

/**
 * 라이브 영수증 이미지 — 화면 밖에 그려 html-to-image로 PNG를 만든다(ImageMaker).
 * 폭은 고정, 높이는 내용만큼(긴 제목은 줄바꿈, 품목 수 제한 없음 — 고정 높이·
 * overflow hidden·nowrap을 쓰지 않는다). 배치는 스펙 "디자인" 순서 그대로.
 */
export const ReceiptImage = forwardRef<
  HTMLDivElement,
  {
    receipt: Receipt;
    lang: ReceiptLang;
    /** 비면 NAME 줄을 뺀다 */
    nickname: string;
    createdAt: Date;
    /** 종이 색(라이트·다크) — 형식 고르기 미리보기는 기본 라이트 */
    theme?: ReceiptTheme;
  }
>(function ReceiptImage(
  { receipt, lang, nickname, createdAt, theme = "light" },
  ref,
) {
  const palette = receiptPalette(theme);
  // 아래 주소는 영수증 언어가 아니라 페이지 언어(share-url.ts)
  const { lang: pageLang } = useI18n();
  const labels = RECEIPT_LABELS[lang];
  const name = nickname.trim();
  const songTotal = receipt.paid + receipt.balanceDue;
  const teeth = Array.from({ length: ZIGZAG_TEETH }, (_, i) => {
    const w = RECEIPT_WIDTH / ZIGZAG_TEETH;
    return `${i * w},0 ${i * w + w / 2},${ZIGZAG_HEIGHT} ${(i + 1) * w},0`;
  }).join(" ");

  return (
    <div
      ref={ref}
      style={{
        width: RECEIPT_WIDTH,
        fontFamily: '"ReceiptPixel", "ReceiptHangul", sans-serif',
        fontSize: BODY_PX,
        lineHeight: 1.5,
        color: palette.ink,
      }}
    >
      <div
        style={{ background: palette.paper, padding: `48px ${PAD_X}px 24px` }}
      >
        {/* 로고 → ① 즛토마요 문자 → ② 제목 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={palette.logo}
          alt=""
          width={300}
          height={(300 * 32.5) / 211}
          style={{ display: "block", margin: "0 auto" }}
        />
        <div style={{ marginTop: 20 }}>
          <Moji line={MOJI_TITLE} height={30} color={palette.purple} />
        </div>
        <div
          style={{
            marginTop: 16,
            textAlign: "center",
            fontSize: 36,
            letterSpacing: 2,
          }}
        >
          MIDNIGHT LIVE RECEIPT
        </div>

        <Divider color={palette.ink} />
        <Line
          label={`${labels.no} ${receipt.no}`}
          value={formatIssuedAt(createdAt)}
        />
        {name && <Line label={labels.name} value={name} />}

        <Divider color={palette.ink} />
        {/* ④ 총 공연 수 */}
        <div style={row}>
          <span>
            <Txt>{labels.lives}</Txt>
          </span>
          <span style={{ fontSize: 72, lineHeight: 1, color: palette.purple }}>
            {receipt.lives}
          </span>
        </div>
        <div style={{ ...row, color: palette.gray, marginTop: 8 }}>
          <span style={wrap}>
            <Txt>{`${labels.oneMan} ${receipt.oneMan} · ${labels.fesEvent} ${receipt.fesEvent}`}</Txt>
          </span>
          <span>
            <Txt>{`${receipt.regions} ${labels.regions}`}</Txt>
          </span>
        </div>

        <Divider color={palette.ink} />
        {/* 품목: 처음 간 날 · 투어·공연명 · ×횟수 / 지역 · 마지막 날 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {receipt.items.map((item) => (
            <div key={item.key}>
              <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
                <span style={{ color: palette.purple }}>{item.firstDate}</span>
                <span style={wrap}>
                  <Txt>{item.title}</Txt>
                </span>
                <span>×{item.count}</span>
              </div>
              <div style={{ color: palette.gray, paddingLeft: 12 * 8 + 16 }}>
                <Txt>
                  {[
                    ...item.regions,
                    ...(item.lastDate ? [`~${item.lastDate}`] : []),
                  ].join(" · ")}
                </Txt>
              </div>
            </div>
          ))}
        </div>

        <Divider color={palette.ink} />
        <Line label={labels.songsHeard} value={receipt.songsHeard} />
        <Line label={labels.firstPlayed} value={receipt.firstPlayed} />

        {receipt.mostHeard.length > 0 && (
          <>
            <Divider color={palette.ink} />
            <div>
              <Txt>{labels.mostHeard}</Txt>
            </div>
            {receipt.mostHeard.map((song, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: 16,
                  alignItems: "baseline",
                  color: index === 0 ? palette.purple : undefined,
                }}
              >
                <span>{index + 1}</span>
                <span style={wrap}>
                  <Txt>{song.title}</Txt>
                </span>
                <span>×{song.count}</span>
              </div>
            ))}
          </>
        )}

        <Divider color={palette.ink} />
        <Line label={labels.firstLive} value={receipt.firstLive ?? "-"} />
        <Line label={labels.lastLive} value={receipt.lastLive ?? "-"} />
        <Line
          label={labels.firstToLast}
          value={`${receipt.days} ${labels.days}`}
        />

        <Divider color={palette.ink} />
        {/* ⑤ 성불 정산 + ⑥ 도장 */}
        {/* 오른쪽 STAMP_SPACE는 도장 자리 — 숫자가 도장 밑에 깔리지 않게 세 줄 모두 비운다 */}
        <div style={{ position: "relative", paddingRight: STAMP_SPACE }}>
          <Line label={labels.paid} value={`${receipt.paid} ${labels.songs}`} />
          <div style={{ color: palette.gray }}>
            <Line
              label={labels.balanceDue}
              value={`${receipt.balanceDue} ${labels.songs}`}
            />
          </div>
          <div style={{ ...row, marginTop: 12, fontSize: 36 }}>
            <span>
              <Txt>{labels.total}</Txt>
            </span>
            <span style={{ color: palette.purple }}>PRICELESS</span>
          </div>
          <Stamp paid={receipt.paid} total={songTotal} color={palette.purple} />
        </div>

        <Divider color={palette.ink} />
        {/* ⑦ 끝인사 + 바코드 + 주소 */}
        <Moji line={MOJI_FAREWELL} height={30} color={palette.purple} />
        <div style={{ textAlign: "center", color: palette.gray, marginTop: 8 }}>
          <Txt>{labels.seeYou}</Txt>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 3,
            height: 64,
            marginTop: 20,
          }}
        >
          {barcodeBars(receipt.no).map((barWidth, index) => (
            <div
              key={index}
              style={{ width: barWidth * 2, background: palette.ink }}
            />
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 8 }}>
          {attendancePageUrl(pageLang).replace(/^https:\/\//, "")}
        </div>
      </div>
      {/* 종이 아래 끝 톱니 */}
      <svg
        width={RECEIPT_WIDTH}
        height={ZIGZAG_HEIGHT}
        style={{ display: "block" }}
        aria-hidden
      >
        <polygon points={teeth} fill={palette.paper} />
      </svg>
    </div>
  );
});
