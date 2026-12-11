-- 영어 공연명 정리(영수증 EN 모드용, 사용자 확인 2026-12-11)
-- 1. 元素どろ団子TOUR: 회원 한정 『コズミックどろ団子ツアー』(Cosmic Dorodango)와 같은 낱말 표기로 맞춤
update tours
set title_en = '5 Years of Activity Premium "Elemental Dorodango TOUR"'
where title = '活動5年プレミアム 『元素どろ団子TOUR』';

-- 2. 오키나와 출장소: 본 투어(原始五年巡回公演 「喫茶・愛のペガサス」) 영어 표기와 맞춤
update lives
set title_en = 'Primitive Five Years Tour Performance "Cafe: Pegasus of Love" Okinawa Branch'
where tour_id is null
  and title = '原始五年巡回公演 「喫茶・愛のペガサス」 沖縄出張所';
