insert into feature_requests (id, title, description, votes, created_at) values
  (1, 'Dark mode', 'Add a dark theme toggle so the app is easier on the eyes at night.', 7, now()),
  (2, 'Slack integration', 'Notify our team Slack channel whenever a new feature request gets 10+ upvotes.', 4, now()),
  (3, 'Export to CSV', 'Let us download the full list of feature requests and their vote counts as a CSV file.', 2, now())
on conflict (id) do nothing;

select setval('feature_requests_id_seq', (select max(id) from feature_requests));
