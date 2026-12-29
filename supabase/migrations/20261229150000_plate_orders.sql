-- JEJU PLATE 주문 (/plate 메뉴판에서 손님이 보내요)
-- 메뉴 이름은 바뀔 수 있어서 주문할 때의 글자를 그대로 남겨요. 결제 정보는 없어요.

create table public.plate_orders (
  id          uuid primary key,                         -- 손님 화면이 만든 값. 같은 주문을 두 번 보내도 한 건만 남아요
  name        text not null check (char_length(name) between 1 and 20),  -- 이름 또는 별명
  tea         text not null,
  temp        text not null,
  cake        text not null,
  postcard    text not null,
  status      text not null default 'new' check (status in ('new', 'done', 'canceled')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index plate_orders_created_idx on public.plate_orders (created_at desc);

alter table public.plate_orders enable row level security;
