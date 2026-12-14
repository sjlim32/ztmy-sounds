-- 곡 DB에 있는 커버곡(유심론·프론트 메모리)을 세트리스트에서 song_id로 연결한다.
-- 지금까지는 note(type "cover" + title)로만 들어가 참전 기록·곡 통계에 빠져 있었다.
-- note에는 커버 표시용 type·original_artist만 남긴다(제목은 곡 행에서 읽는다).

update public.setlists
set song_id = (select id from public.songs where slug = 'yushinron'),
    note = jsonb_build_object('type', 'cover', 'original_artist', note->>'original_artist')
where song_id is null
  and note->>'type' = 'cover'
  and note->>'title' = '有心論';

update public.setlists
set song_id = (select id from public.songs where slug = 'front-memory'),
    note = jsonb_build_object('type', 'cover', 'original_artist', note->>'original_artist')
where song_id is null
  and note->>'type' = 'cover'
  and note->>'title' = 'フロントメモリー';
