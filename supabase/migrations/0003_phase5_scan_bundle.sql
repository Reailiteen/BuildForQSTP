create or replace function public.create_scan_outcome_bundle(
  p_signal_id uuid,
  p_signal_status text,
  p_signal_content_hash text,
  p_scan_job_id uuid,
  p_item_status text,
  p_result_summary text default null,
  p_error_message text default null,
  p_resource_id uuid default null,
  p_portfolio_startup_ids uuid[] default null,
  p_portfolio_signal_ids uuid[] default null,
  p_portfolio_title text default null,
  p_portfolio_summary text default null,
  p_portfolio_milestone_type text default null,
  p_portfolio_importance_score numeric default null,
  p_portfolio_confidence numeric default null,
  p_portfolio_evidence text[] default null,
  p_portfolio_validation_status text default 'pending',
  p_portfolio_public_participation_status text default 'pending',
  p_portfolio_embargo_until timestamptz default null,
  p_portfolio_suggested_action text default null,
  p_review_card_type text default null,
  p_review_title text default null,
  p_review_startup_ids uuid[] default null,
  p_review_summary text default null,
  p_review_qstp_status text default 'needs_review',
  p_review_suggested_action text default null
)
returns table (
  portfolio_update_id uuid,
  review_card_id uuid,
  scan_job_item_id uuid
)
language plpgsql
as $$
declare
  v_portfolio_update_id uuid;
  v_review_card_id uuid;
  v_scan_job_item_id uuid;
begin
  update public.signals
  set
    status = p_signal_status,
    content_hash = p_signal_content_hash
  where id = p_signal_id;

  if p_portfolio_title is not null then
    insert into public.portfolio_updates (
      startup_ids,
      signal_ids,
      title,
      summary,
      milestone_type,
      importance_score,
      confidence,
      evidence,
      validation_status,
      public_participation_status,
      embargo_until,
      suggested_action
    )
    values (
      coalesce(p_portfolio_startup_ids, '{}'),
      coalesce(p_portfolio_signal_ids, '{}'),
      p_portfolio_title,
      p_portfolio_summary,
      p_portfolio_milestone_type,
      coalesce(p_portfolio_importance_score, 0),
      coalesce(p_portfolio_confidence, 0),
      coalesce(p_portfolio_evidence, '{}'),
      coalesce(p_portfolio_validation_status, 'pending'),
      coalesce(p_portfolio_public_participation_status, 'pending'),
      p_portfolio_embargo_until,
      p_portfolio_suggested_action
    )
    returning id into v_portfolio_update_id;

    insert into public.review_cards (
      card_type,
      title,
      startup_ids,
      portfolio_update_ids,
      summary,
      qstp_status,
      suggested_action
    )
    values (
      coalesce(p_review_card_type, 'detected_update'),
      coalesce(p_review_title, p_portfolio_title),
      coalesce(p_review_startup_ids, p_portfolio_startup_ids, '{}'),
      array[v_portfolio_update_id],
      p_review_summary,
      coalesce(p_review_qstp_status, 'needs_review'),
      p_review_suggested_action
    )
    returning id into v_review_card_id;
  end if;

  insert into public.scan_job_items (
    scan_job_id,
    resource_id,
    status,
    result_summary,
    error_message
  )
  values (
    p_scan_job_id,
    p_resource_id,
    p_item_status,
    p_result_summary,
    p_error_message
  )
  returning id into v_scan_job_item_id;

  return query select v_portfolio_update_id, v_review_card_id, v_scan_job_item_id;
end;
$$;
