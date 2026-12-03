-- plugless(「ZUTOMAYO PLUGLESS」at. ビルボードライブ) — 공연일마다 하루 2회 공연했다.
--   2022-03-18 Billboard Live OSAKA · 2022-03-20 Billboard Live TOKYO
--   1회차 15:30 · 2회차 18:30
--
-- 회차는 lives.metadata.shows에 적는다(20261112000000_add_setlist_show_number.sql,
-- 형식은 src/features/zutopia/lives/shows.ts). 공연일 행이 각각 하루라 day는 비우고,
-- 이름은 cleaning-labo처럼 적지 않는다("1회차"·"2회차"로 보인다).
-- 두 회차의 세트리스트는 같아서 setlists는 그대로 둔다(show_number가 빈 행 = 모든 회차).
--
-- 참전 기록 체크 키는 1회차가 예전과 같은 "공연id:날짜"라 이미 한 체크는 1회차로 남는다.
-- 다시 실행해도 안전하다(shows만 같은 값으로 덮어쓴다).

update public.lives l
set metadata = coalesce(l.metadata, '{}'::jsonb) || jsonb_build_object(
  'shows', jsonb_build_array(
    jsonb_build_object('show', 1, 'show_start', '15:30'),
    jsonb_build_object('show', 2, 'show_start', '18:30')
  )
)
from public.tours t
where l.tour_id = t.id
  and t.slug = 'plugless'
  and l.start_date in (date '2022-03-18', date '2022-03-20');
