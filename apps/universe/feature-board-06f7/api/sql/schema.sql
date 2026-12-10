-- Idempotent: this runs before every deploy, not just the first.
create table if not exists feature_requests (
    id          serial primary key,
    title       varchar(80)  not null,
    description varchar(280) not null,
    votes       integer      not null default 0,
    created_at  timestamp    default now()
);
