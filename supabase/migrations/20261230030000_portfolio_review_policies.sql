alter table public.portfolio_reviews
  add column if not exists hidden boolean not null default false;

alter table public.portfolio_reviews
  add constraint portfolio_reviews_rating_range
  check (rating between 1 and 5);

alter table public.portfolio_reviews
  add constraint portfolio_reviews_reviewer_name_length
  check (char_length(btrim(reviewer_name)) between 1 and 100);

alter table public.portfolio_reviews
  add constraint portfolio_reviews_comment_length
  check (char_length(btrim(comment)) between 3 and 5000);

grant select, insert on table public.portfolio_reviews to anon, authenticated;
grant update, delete on table public.portfolio_reviews to authenticated;

drop policy if exists "public read reviews" on public.portfolio_reviews;
create policy "public read visible reviews"
  on public.portfolio_reviews
  for select
  to anon, authenticated
  using (not hidden or (select public.is_portfolio_admin()));

drop policy if exists "public insert reviews" on public.portfolio_reviews;
create policy "public insert reviews"
  on public.portfolio_reviews
  for insert
  to anon, authenticated
  with check (
    not hidden
    and char_length(btrim(reviewer_name)) between 1 and 100
    and char_length(btrim(comment)) between 3 and 5000
    and rating between 1 and 5
  );

drop policy if exists "portfolio review admin update" on public.portfolio_reviews;
create policy "portfolio review admin update"
  on public.portfolio_reviews
  for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "portfolio review admin delete" on public.portfolio_reviews;
create policy "portfolio review admin delete"
  on public.portfolio_reviews
  for delete
  to authenticated
  using ((select public.is_portfolio_admin()));
