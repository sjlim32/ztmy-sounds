import { Fragment } from "react";
import { SectionHeader } from "@/components/SectionHeader";
import {
  GOODS_LINEUP,
  formatYen,
  type GoodsItem,
} from "@/features/info/data/goods";

/**
 * 첫 줄: 이름(+짧은 풀이) · 한정 표시 — 오른쪽 가격. 둘째 줄: 색상(있을 때만,
 * 흐린 글자 " / "로 구분, MART 전용 한정 색은 분홍).
 */
function ItemRow({ item }: { item: GoodsItem }) {
  return (
    <li className="flex flex-col gap-0.5 py-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 text-sm leading-snug">
          <span className="font-semibold text-white">{item.name}</span>
          {item.note && <span className="text-white/55"> ({item.note})</span>}
          {item.premiumOnly && (
            <span className="text-ztmy-sun"> · PREMIUM 한정</span>
          )}
          {item.onlineOnly && (
            <span className="text-ztmy-sky"> · 온라인 한정</span>
          )}
        </p>
        <span className="shrink-0 font-mono text-sm text-white/90 tabular-nums">
          {formatYen(item.price)}
        </span>
      </div>
      {item.variants && item.variants.length > 0 && (
        <p className="text-sm leading-snug text-white/55">
          {item.variants.map((variant, index) => (
            <Fragment key={variant.name}>
              {index > 0 && " / "}
              <span className={variant.limited ? "text-ztmy-pink" : undefined}>
                {variant.name}
              </span>
            </Fragment>
          ))}
        </p>
      )}
    </li>
  );
}

/**
 * 굿즈 라인업 — 카드 한 장 안에서 분류별 작은 제목 + 구분선 목록(태블릿부터 두 단).
 * 색상은 이름 아랫줄에, MART에서만 파는 한정 색(Limited Color)은 분홍 글자.
 */
export function GoodsLineup() {
  const total = GOODS_LINEUP.reduce(
    (sum, category) =>
      sum +
      category.items.reduce(
        (count, item) => count + Math.max(1, item.variants?.length ?? 0),
        0,
      ),
    0,
  );

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={<h3>새 굿즈 목록</h3>} meta={`${total}종`} />

      <p className="text-sm text-white/60">
        <span className="text-ztmy-pink">분홍 색상</span>은 ZUTOMAYO MART에서만
        파는 한정 색(Limited Color)으로, 회장에서는 팔지 않습니다.
      </p>

      <div className="tablet:columns-2 tablet:gap-8 tablet:p-4 rounded-card border border-white/10 bg-black/35 p-3.5 backdrop-blur-xs">
        {GOODS_LINEUP.map((category) => (
          <div key={category.id} className="mb-4 break-inside-avoid last:mb-0">
            <h4 className="border-b border-white/15 pb-1 text-sm font-semibold text-white/70">
              {category.label}
            </h4>
            <ul className="flex flex-col divide-y divide-white/5">
              {category.items.map((item) => (
                <ItemRow key={item.name} item={item} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
