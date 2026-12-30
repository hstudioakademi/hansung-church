-- 한성교회 홈페이지 · 은혜나눔 열기
-- Supabase SQL Editor(https://supabase.com/dashboard/project/clfqcuulrnmtywlrucdz/sql/new)에
-- 이 파일 내용을 전부 붙여 넣고 Run 한 번.

-- 10. 은혜나눔 — 성도 누구나 글 남기기 (암호 없이)
--     이 아래를 Supabase SQL Editor에 붙여 넣고 Run 한 번.
--     글만 올라간다. 사진·파일·영상은 못 올리고, 인터넷 주소와 전화번호가 든 글은 막는다.

create or replace function hs_share(p_title text, p_writer text, p_body text)
returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare new_id bigint; t text; w text; b text;
begin
  t := trim(coalesce(p_title, ''));
  w := trim(coalesce(p_writer, ''));
  b := trim(coalesce(p_body, ''));

  if length(t) < 2  or length(t) > 60   then raise exception 'title'; end if;
  if length(b) < 10 or length(b) > 4000 then raise exception 'body';  end if;

  -- 광고 막기: 인터넷 주소, 전화번호
  if (t || ' ' || b) ~* '(https?://|www\.|[a-z0-9-]+\.(com|net|kr|co\.kr|org|me|io|shop)|01[016789][.\- ]?[0-9]{3,4}[.\- ]?[0-9]{4})'
    then raise exception 'link'; end if;

  -- 같은 제목이 10분 안에 또 들어오면 막는다
  if exists (select 1 from hs_post
             where board = 'special01' and title = t
               and created_at > now() - interval '10 minutes')
    then raise exception 'dup'; end if;

  -- 글자만 남기고 줄 바꿈만 살린다
  b := replace(replace(replace(b, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  b := '<p>' || replace(b, E'\n', '<br />') || '</p>';

  insert into hs_post (board, title, date, writer, body)
  values ('special01', t, current_date, left(coalesce(nullif(w, ''), '성도'), 20), b)
  returning id into new_id;
  return new_id;
end $$;

grant execute on function hs_share(text, text, text) to anon, authenticated;
