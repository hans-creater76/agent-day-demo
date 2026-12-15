-- 생산 배치: CSV 한 줄이 배치 한 건, 번호(B-0001~)는 행 순서
CREATE TABLE production_batches (
  batch_seq integer GENERATED ALWAYS AS IDENTITY,
  batch_no text GENERATED ALWAYS AS ('B-' || lpad(batch_seq::text, 4, '0')) STORED PRIMARY KEY,
  production_volume integer NOT NULL,
  production_cost double precision NOT NULL,
  supplier_quality double precision NOT NULL,
  delivery_delay integer NOT NULL,
  defect_rate double precision NOT NULL, -- 1,000개당 불량 개수
  quality_score double precision NOT NULL,
  maintenance_hours integer NOT NULL,
  downtime_percentage double precision NOT NULL,
  inventory_turnover double precision NOT NULL,
  stockout_rate double precision NOT NULL,
  worker_productivity double precision NOT NULL,
  safety_incidents integer NOT NULL,
  energy_consumption double precision NOT NULL,
  energy_efficiency double precision NOT NULL,
  additive_process_time double precision NOT NULL,
  additive_material_cost double precision NOT NULL,
  defect_status integer NOT NULL -- 사용하지 않음(Q-001 답 3)
);

CREATE TABLE capa_actions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_no text NOT NULL REFERENCES production_batches (batch_no),
  title text NOT NULL,
  cause text NOT NULL,
  action text NOT NULL,
  owner text NOT NULL,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT '열림' CHECK (status IN ('열림', '진행 중', '완료')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX capa_actions_batch_no_idx ON capa_actions (batch_no);
