-- 편곡자 오타: MILABO의 "쿠보다 신고"를 다른 곡과 같은 "쿠보타 신고"(久保田真悟)로 맞춤
-- (곡 목록 "편곡별" 묶음이 둘로 갈리던 것, 사용자 확인 2026-12-11)
update songs
set arranger = array_replace(arranger, '쿠보다 신고', '쿠보타 신고')
where '쿠보다 신고' = any(arranger);
