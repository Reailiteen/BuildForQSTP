create or replace view dashboard_review_cards as
select
  rc.id,
  rc.card_type,
  rc.title,
  rc.qstp_status,
  rc.suggested_action,
  rc.startup_ids,
  rc.portfolio_update_ids,
  rc.created_at,
  coalesce(max(pu.importance_score), 0) as max_importance_score,
  coalesce(
    (
      select array_agg(s.name order by s.name)
      from startups s
      where s.id = any(rc.startup_ids)
    ),
    '{}'::text[]
  ) as startup_names
from review_cards rc
left join portfolio_updates pu on pu.id = any(rc.portfolio_update_ids)
group by rc.id;

create or replace view dashboard_metrics as
select
  (select count(*)::int from startups where status = 'active') as active_startups,
  (select count(*)::int from portfolio_updates where created_at >= now() - interval '7 days') as updates_this_week,
  (select count(*)::int from review_cards where qstp_status in ('pending_founder_validation', 'pending_public_approval')) as pending_founder_items,
  (select count(*)::int from review_cards where qstp_status = 'ready_for_content') as ready_for_content,
  (select count(*)::int from generated_content where status in ('published', 'mock_published')) as posts_published;
