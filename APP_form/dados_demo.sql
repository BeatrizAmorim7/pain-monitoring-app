-- =====================================================================
-- Dados de demonstração
-- Cria uma utente fictícia (n.º de utente 999999999) com 8 semanas de
-- registos de dor, PHQ e medicação, para ver o dashboard preenchido.
--
-- Correr depois do script_tabelas_final.sql.
-- Pode ser corrido várias vezes: começa por apagar a utente de demonstração
-- (os registos ligados a ela são apagados em cascata).
-- =====================================================================

DELETE FROM personal_info WHERE n_utente = '999999999';

-- Dados pessoais
INSERT INTO personal_info (n_utente, name, gender)
VALUES ('999999999', 'Maria Silva', 'Female');

INSERT INTO address (n_utente, address_line, city, district, postal_code, country)
VALUES ('999999999', 'Rua do Exemplo, 10', 'Braga', 'Braga', '4700-000', 'Portugal');

INSERT INTO contact (n_utente, communication_type, communication_value)
VALUES ('999999999', 'Telemóvel', '910 000 000');

INSERT INTO diagnosis (n_utente, name, onset_date, severity, severity_details)
VALUES ('999999999', 'Lombalgia crónica', CURRENT_DATE - 400, 'Moderate',
        'Dor lombar com irradiação ocasional para a perna esquerda');

-- Registos de dor (12 registos ao longo de 8 semanas, com melhoria gradual)
DO $$
DECLARE
  -- há quantos dias foi cada registo
  dias        int[]  := ARRAY[56, 51, 47, 42, 38, 33, 28, 24, 19, 14, 9, 4];
  intensidade text[] := ARRAY['Severe pain','Severe pain','Moderate pain','Severe pain',
                              'Moderate pain','Moderate pain','Moderate pain','Mild pain',
                              'Moderate pain','Mild pain','Mild pain','Mild pain'];
  progressao  text[] := ARRAY['Worsening','Unchanged','Improving','Worsening',
                              'Improving','Unchanged','Improving','Improving',
                              'Worsening','Improving','Improving','Unchanged'];
  local_dor   text[] := ARRAY['Lombar','Lombar','Costas','Lombar','Perna esquerda','Lombar',
                              'Costas','Lombar','Perna esquerda','Lombar','Costas','Lombar'];
  descricao   text[] := ARRAY['Dor forte ao acordar, difícil levantar da cama',
                              'Dor constante durante o dia de trabalho',
                              'Dor mais leve depois de fazer alongamentos',
                              'Piorou depois de carregar compras',
                              'Dor a descer pela perna ao fim do dia',
                              'Dor semelhante aos últimos dias',
                              'Melhor com calor local e repouso',
                              'Apenas desconforto ligeiro de manhã',
                              'Voltou a doer depois de muitas horas sentada',
                              'Bastante melhor, quase sem dor',
                              'Dor ligeira só ao fim do dia',
                              'Desconforto ligeiro e estável'];
  agravante   text[] := ARRAY['Estar muito tempo sentada','Estar muito tempo sentada','Frio',
                              'Levantar pesos','Estar muito tempo sentada','Stress',
                              'Estar muito tempo sentada','Frio','Estar muito tempo sentada',
                              'Stress','Estar muito tempo sentada','Frio'];
  alivio      text[] := ARRAY['Analgésico','Calor local','Alongamentos','Analgésico',
                              'Repouso','Calor local','Calor local','Alongamentos',
                              'Repouso','Alongamentos','Calor local','Alongamentos'];
  sintoma     text[] := ARRAY['Rigidez muscular','Dificuldade em dormir','Rigidez muscular',
                              'Dificuldade em dormir','Formigueiro na perna','Fadiga',
                              'Rigidez muscular','Fadiga','Formigueiro na perna',
                              'Rigidez muscular','Fadiga','Rigidez muscular'];
  gravidade   text[] := ARRAY['Severe','Moderate','Moderate','Severe','Moderate','Mild',
                              'Moderate','Mild','Moderate','Mild','Mild','Mild'];
  -- nível do PHQ em cada registo (0 = nada, 3 = quase todos os dias)
  nivel_phq   int[]  := ARRAY[2, 2, 2, 2, 1, 1, 1, 1, 1, 0, 0, 0];
  respostas   text[] := ARRAY['Not at all','Several days','More than half the days','Nearly every day'];
  dificuldade text[] := ARRAY['Not difficult at all','Somewhat difficult','Very difficult','Extremely difficult'];

  s  uuid;
  ts timestamp;
  n  int;
BEGIN
  FOR i IN 1..array_length(dias, 1) LOOP
    s  := gen_random_uuid();
    ts := date_trunc('day', now()) - make_interval(days => dias[i]) + interval '20 hours';
    n  := nivel_phq[i];

    INSERT INTO pain_symptom (id, n_utente, name, occurrence, progression, description, created_at)
    VALUES (s, '999999999', 'Dor lombar',
            CASE WHEN i = 1 THEN 'First occurrence' ELSE 'Recurrence' END,
            progressao[i], descricao[i], ts);

    INSERT INTO abbey_pain_scale (id_symptom, pain_score_category, pain_type, date, time, created_at)
    VALUES (s, intensidade[i], 'Chronic', ts::date, ts::time, ts);

    INSERT INTO body_sites (id_symptom, body_site, created_at)
    VALUES (s, local_dor[i], ts);

    INSERT INTO precipitating_factor (id_symptom, factor, created_at)
    VALUES (s, agravante[i], ts);

    INSERT INTO resolving_factor (id_symptom, factor, created_at)
    VALUES (s, alivio[i], ts);

    INSERT INTO associated_symptom (id_symptom, name, occurrence, severity, created_at)
    VALUES (s, sintoma[i], 'Recurrence', gravidade[i], ts);

    INSERT INTO phq9 (id_symptom, sleep_issues, tiredness, appetite, concentration,
                      self_harm_thoughts, life_difficulty, date, time, created_at)
    VALUES (s,
            respostas[n + 1],                    -- sono
            respostas[LEAST(n + 1, 3) + 1],      -- cansaço (um pouco acima)
            respostas[GREATEST(n - 1, 0) + 1],   -- apetite (um pouco abaixo)
            respostas[n + 1],                    -- concentração
            respostas[1],                        -- 'Not at all'
            dificuldade[LEAST(n, 2) + 1],
            ts::date, ts::time, ts);
  END LOOP;
END $$;

-- Medicação
INSERT INTO patient_medication (n_utente, nome_medicamento, dose, duracao_administracao, created_at) VALUES
  ('999999999', 'Paracetamol',     '1 g de 8 em 8 horas',      '7 dias',  now() - interval '56 days'),
  ('999999999', 'Ibuprofeno',      '400 mg de 12 em 12 horas', '5 dias',  now() - interval '42 days'),
  ('999999999', 'Ciclobenzaprina', '5 mg ao deitar',           '14 dias', now() - interval '38 days'),
  ('999999999', 'Paracetamol',     '1 g quando necessário',    '10 dias', now() - interval '19 days');
