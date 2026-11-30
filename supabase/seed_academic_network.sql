-- InfoCampus | Seed de demonstração acadêmica
-- Execute SOMENTE em desenvolvimento/homologação, após aplicar a migration
-- 20261130000001_expand_opportunity_types.sql.
--
-- Cria 18 contas técnicas de demonstração (3 por curso) usando o trigger
-- on_auth_user_created existente. Os e-mails são institucionais fictícios e
-- as contas ficam SEM senha e SEM confirmação de e-mail: não podem autenticar.
-- Não apaga tabelas nem altera perfis existentes. Reexecução é idempotente.
--
-- Os eventos e oportunidades são exemplos de demonstração, não editais reais.

begin;

-- 1. Categorias editoriais
insert into public.categories (name, slug, description) values
  ('Ciência e Tecnologia', 'ciencia-tecnologia', 'Tecnologia, computação e inovação.'),
  ('Ciências Agrárias', 'ciencias-agrarias', 'Zootecnia, produção animal e sustentabilidade.'),
  ('Ciências Exatas', 'ciencias-exatas', 'Química, matemática e aplicações.'),
  ('Ciências da Vida', 'ciencias-da-vida', 'Biologia, biodiversidade e conservação.'),
  ('Alimentos', 'alimentos', 'Ciência, tecnologia e segurança dos alimentos.'),
  ('Pesquisa e Extensão', 'pesquisa-extensao', 'Projetos acadêmicos, pesquisa e extensão.')
on conflict (slug) do nothing;

-- 2. Usuários fictícios: três estudantes por curso.
-- O trigger existente cria profiles e user_roles automaticamente.
with students(username, full_name, course, cohort, bio, avatar_url, gender, avatar_no) as (
  values
    ('cc.luiza', 'Luiza Martins', 'Ciência da Computação', '2024.1', 'Estudante interessada em desenvolvimento web, acessibilidade e interfaces que resolvem problemas reais.', 'https://i.pravatar.cc/300?img=47', 'feminino', 47),
    ('cc.rafael', 'Rafael Costa', 'Ciência da Computação', '2023.2', 'Gosto de algoritmos, inteligência artificial e projetos colaborativos de software livre.', 'https://i.pravatar.cc/300?img=12', 'masculino', 12),
    ('cc.beatriz', 'Beatriz Nascimento', 'Ciência da Computação', '2025.1', 'Explorando dados, segurança da informação e programação competitiva.', 'https://i.pravatar.cc/300?img=44', 'feminino', 44),

    ('zoo.mateus', 'Mateus Oliveira', 'Zootecnia', '2024.1', 'Interesse em nutrição de ruminantes, pastagens e produção animal sustentável.', 'https://i.pravatar.cc/300?img=14', 'masculino', 14),
    ('zoo.ana', 'Ana Clara Ribeiro', 'Zootecnia', '2023.2', 'Estudo bem-estar animal, comportamento e manejo responsável.', 'https://i.pravatar.cc/300?img=49', 'feminino', 49),
    ('zoo.pedro', 'Pedro Henrique Lima', 'Zootecnia', '2025.1', 'Curioso sobre genética, melhoramento animal e tecnologias no campo.', 'https://i.pravatar.cc/300?img=13', 'masculino', 13),

    ('qui.julia', 'Júlia Ferreira', 'Química', '2024.1', 'Química analítica, práticas de laboratório e divulgação científica.', 'https://i.pravatar.cc/300?img=45', 'feminino', 45),
    ('qui.gabriel', 'Gabriel Sousa', 'Química', '2023.2', 'Interesse em química ambiental, materiais e métodos instrumentais.', 'https://i.pravatar.cc/300?img=15', 'masculino', 15),
    ('qui.marina', 'Marina Alves', 'Química', '2025.1', 'Aprendendo sobre síntese, análise de substâncias e segurança em laboratório.', 'https://i.pravatar.cc/300?img=48', 'feminino', 48),

    ('bio.leticia', 'Letícia Carvalho', 'Ciências Biológicas', '2024.1', 'Apaixonada por biodiversidade, ecologia de campo e conservação.', 'https://i.pravatar.cc/300?img=46', 'feminino', 46),
    ('bio.vitor', 'Vitor Mendes', 'Ciências Biológicas', '2023.2', 'Interesse em zoologia, inventários de fauna e educação ambiental.', 'https://i.pravatar.cc/300?img=16', 'masculino', 16),
    ('bio.isabela', 'Isabela Rocha', 'Ciências Biológicas', '2025.1', 'Estudo botânica, microbiologia e conservação de ecossistemas.', 'https://i.pravatar.cc/300?img=43', 'feminino', 43),

    ('cta.camila', 'Camila Barros', 'Ciência e Tecnologia de Alimentos', '2024.1', 'Interesse em microbiologia de alimentos, qualidade e desenvolvimento de produtos.', 'https://i.pravatar.cc/300?img=50', 'feminino', 50),
    ('cta.diego', 'Diego Santos', 'Ciência e Tecnologia de Alimentos', '2023.2', 'Estudo processamento, conservação e aproveitamento integral de alimentos.', 'https://i.pravatar.cc/300?img=17', 'masculino', 17),
    ('cta.lara', 'Lara Gomes', 'Ciência e Tecnologia de Alimentos', '2025.1', 'Curiosa sobre análise sensorial, rotulagem e segurança dos alimentos.', 'https://i.pravatar.cc/300?img=42', 'feminino', 42),

    ('mat.nicolas', 'Nicolas Araújo', 'Matemática', '2024.1', 'Gosto de matemática aplicada, estatística e modelagem de problemas.', 'https://i.pravatar.cc/300?img=18', 'masculino', 18),
    ('mat.helena', 'Helena Dias', 'Matemática', '2023.2', 'Interesse em educação matemática, resolução de problemas e materiais didáticos.', 'https://i.pravatar.cc/300?img=41', 'feminino', 41),
    ('mat.igor', 'Igor Almeida', 'Matemática', '2025.1', 'Explorando cálculo, programação científica e visualização de dados.', 'https://i.pravatar.cc/300?img=11', 'masculino', 11)
)
insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  is_sso_user, is_anonymous
)
select
  md5('infocampus-demo-user:' || s.username)::uuid,
  'authenticated',
  'authenticated',
  s.username || '.seed@acad.ifma.edu.br',
  null,
  null,
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object(
    'username', s.username,
    'full_name', s.full_name,
    'avatar_url', s.avatar_url,
    'seed_key', 'infocampus-academic-demo-2026'
  ),
  now() - interval '30 days',
  now() - interval '30 days',
  false,
  false
from students s
on conflict (id) do nothing;

-- Completa os campos acadêmicos depois que o trigger cria os perfis.
with students(username, course, cohort, bio, gender) as (
  values
    ('cc.luiza', 'Ciência da Computação', '2024.1', 'Estudante interessada em desenvolvimento web, acessibilidade e interfaces que resolvem problemas reais.', 'feminino'),
    ('cc.rafael', 'Ciência da Computação', '2023.2', 'Gosto de algoritmos, inteligência artificial e projetos colaborativos de software livre.', 'masculino'),
    ('cc.beatriz', 'Ciência da Computação', '2025.1', 'Explorando dados, segurança da informação e programação competitiva.', 'feminino'),
    ('zoo.mateus', 'Zootecnia', '2024.1', 'Interesse em nutrição de ruminantes, pastagens e produção animal sustentável.', 'masculino'),
    ('zoo.ana', 'Zootecnia', '2023.2', 'Estudo bem-estar animal, comportamento e manejo responsável.', 'feminino'),
    ('zoo.pedro', 'Zootecnia', '2025.1', 'Curioso sobre genética, melhoramento animal e tecnologias no campo.', 'masculino'),
    ('qui.julia', 'Química', '2024.1', 'Química analítica, práticas de laboratório e divulgação científica.', 'feminino'),
    ('qui.gabriel', 'Química', '2023.2', 'Interesse em química ambiental, materiais e métodos instrumentais.', 'masculino'),
    ('qui.marina', 'Química', '2025.1', 'Aprendendo sobre síntese, análise de substâncias e segurança em laboratório.', 'feminino'),
    ('bio.leticia', 'Ciências Biológicas', '2024.1', 'Apaixonada por biodiversidade, ecologia de campo e conservação.', 'feminino'),
    ('bio.vitor', 'Ciências Biológicas', '2023.2', 'Interesse em zoologia, inventários de fauna e educação ambiental.', 'masculino'),
    ('bio.isabela', 'Ciências Biológicas', '2025.1', 'Estudo botânica, microbiologia e conservação de ecossistemas.', 'feminino'),
    ('cta.camila', 'Ciência e Tecnologia de Alimentos', '2024.1', 'Interesse em microbiologia de alimentos, qualidade e desenvolvimento de produtos.', 'feminino'),
    ('cta.diego', 'Ciência e Tecnologia de Alimentos', '2023.2', 'Estudo processamento, conservação e aproveitamento integral de alimentos.', 'masculino'),
    ('cta.lara', 'Ciência e Tecnologia de Alimentos', '2025.1', 'Curiosa sobre análise sensorial, rotulagem e segurança dos alimentos.', 'feminino'),
    ('mat.nicolas', 'Matemática', '2024.1', 'Gosto de matemática aplicada, estatística e modelagem de problemas.', 'masculino'),
    ('mat.helena', 'Matemática', '2023.2', 'Interesse em educação matemática, resolução de problemas e materiais didáticos.', 'feminino'),
    ('mat.igor', 'Matemática', '2025.1', 'Explorando cálculo, programação científica e visualização de dados.', 'masculino')
)
update public.profiles p
set course = s.course,
    cohort = s.cohort,
    bio = s.bio,
    gender = s.gender,
    links = '[]'::jsonb
from students s
where p.username = s.username;

-- 3. Duas comunidades por curso.
with community_data(slug, name, description, owner_username, course) as (
  values
    ('cc-devlab', 'DevLab — Ciência da Computação', 'Espaço para compartilhar projetos, dúvidas de programação, algoritmos e desenvolvimento de software.', 'cc.luiza', 'Ciência da Computação'),
    ('cc-dados-ia', 'Dados e Inteligência Artificial', 'Discussões sobre ciência de dados, aprendizado de máquina, IA responsável e visualização.', 'cc.rafael', 'Ciência da Computação'),
    ('zoo-manejo', 'Manejo e Bem-estar Animal', 'Troca de experiências sobre comportamento, ambiência, manejo e bem-estar animal.', 'zoo.ana', 'Zootecnia'),
    ('zoo-nutricao', 'Nutrição e Produção Animal', 'Nutrição, forragicultura, genética e sistemas de produção sustentáveis.', 'zoo.mateus', 'Zootecnia'),
    ('qui-laboratorio', 'Química Experimental', 'Rotinas de laboratório, análises, segurança e discussão de resultados experimentais.', 'qui.julia', 'Química'),
    ('qui-ambiental', 'Química Ambiental e Materiais', 'Química verde, tratamento de água, resíduos, materiais e sustentabilidade.', 'qui.gabriel', 'Química'),
    ('bio-biodiversidade', 'Biodiversidade do Maranhão', 'Registros de espécies, ecossistemas maranhenses e conservação da biodiversidade.', 'bio.leticia', 'Ciências Biológicas'),
    ('bio-ecologia', 'Ecologia e Conservação', 'Ecologia de campo, restauração, educação ambiental e proteção de habitats.', 'bio.vitor', 'Ciências Biológicas'),
    ('cta-tecnologia', 'Tecnologia de Alimentos', 'Desenvolvimento de produtos, processamento, conservação e análise sensorial.', 'cta.camila', 'Ciência e Tecnologia de Alimentos'),
    ('cta-seguranca', 'Microbiologia e Segurança dos Alimentos', 'Boas práticas, controle de qualidade, microbiologia e legislação de alimentos.', 'cta.diego', 'Ciência e Tecnologia de Alimentos'),
    ('mat-aplicada', 'Matemática Aplicada', 'Modelagem, estatística, cálculo e aplicações da matemática em outras áreas.', 'mat.nicolas', 'Matemática'),
    ('mat-ensino', 'Ensino e Educação Matemática', 'Materiais didáticos, metodologias de ensino e experiências de aprendizagem.', 'mat.helena', 'Matemática')
)
insert into public.communities (id, name, slug, description, created_by)
select
  md5('infocampus-demo-community:' || c.slug)::uuid,
  c.name, c.slug, c.description,
  p.id
from community_data c
join public.profiles p on p.username = c.owner_username
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    created_by = excluded.created_by;

-- Cada comunidade recebe os três estudantes do curso correspondente.
with community_courses(slug, course) as (
  values
    ('cc-devlab', 'Ciência da Computação'), ('cc-dados-ia', 'Ciência da Computação'),
    ('zoo-manejo', 'Zootecnia'), ('zoo-nutricao', 'Zootecnia'),
    ('qui-laboratorio', 'Química'), ('qui-ambiental', 'Química'),
    ('bio-biodiversidade', 'Ciências Biológicas'), ('bio-ecologia', 'Ciências Biológicas'),
    ('cta-tecnologia', 'Ciência e Tecnologia de Alimentos'), ('cta-seguranca', 'Ciência e Tecnologia de Alimentos'),
    ('mat-aplicada', 'Matemática'), ('mat-ensino', 'Matemática')
)
insert into public.community_members (community_id, user_id)
select c.id, p.id
from community_courses cc
join public.communities c on c.slug = cc.slug
join public.profiles p on p.course = cc.course
on conflict (community_id, user_id) do nothing;

-- 4. Publicações iniciais no feed, uma por comunidade.
with post_data(slug, community_slug, author_username, content, age_days) as (
  values
    ('post-cc-algoritmos', 'cc-devlab', 'cc.luiza', 'Estou organizando um grupo de estudos de algoritmos e estruturas de dados. Quem quiser participar pode comentar quais assuntos gostaria de revisar primeiro.', 2),
    ('post-cc-dados', 'cc-dados-ia', 'cc.rafael', 'Alguém já aplicou modelos de classificação em conjuntos de dados ambientais ou agrícolas? Estou procurando exemplos para um projeto interdisciplinar.', 3),
    ('post-zoo-bem-estar', 'zoo-manejo', 'zoo.ana', 'Quais indicadores vocês consideram mais importantes para avaliar o bem-estar animal em sistemas de criação? Vamos reunir referências e experiências.', 1),
    ('post-zoo-forragens', 'zoo-nutricao', 'zoo.mateus', 'Estou estudando alternativas de forragem para o período seco. Se alguém tiver artigos ou materiais sobre manejo de pastagens, compartilhe por aqui!', 4),
    ('post-qui-titulacao', 'qui-laboratorio', 'qui.julia', 'Dica para quem está revisando titulação: montar uma tabela com indicador, faixa de viragem e aplicação ajudou bastante na minha organização.', 2),
    ('post-qui-agua', 'qui-ambiental', 'qui.gabriel', 'Tenho interesse em estudar parâmetros físico-químicos da água e possíveis aplicações em projetos de monitoramento ambiental.', 5),
    ('post-bio-campo', 'bio-biodiversidade', 'bio.leticia', 'Estamos pensando em montar um catálogo colaborativo de espécies observadas na região. A ideia é registrar local, data e características, sem retirar organismos do ambiente.', 1),
    ('post-bio-herbario', 'bio-ecologia', 'bio.vitor', 'Alguém tem experiência com montagem de coleção botânica didática? Podemos trocar referências sobre identificação e conservação de amostras.', 3),
    ('post-cta-sensorial', 'cta-tecnologia', 'cta.camila', 'Quero reunir estudantes interessados em análise sensorial para discutir desenho de testes, fichas de avaliação e desenvolvimento de novos produtos.', 2),
    ('post-cta-boas-praticas', 'cta-seguranca', 'cta.diego', 'Checklist de boas práticas é um ótimo ponto de partida para revisar segurança dos alimentos. Quais etapas vocês acham mais difíceis de controlar?', 4),
    ('post-mat-modelagem', 'mat-aplicada', 'mat.nicolas', 'Estou procurando problemas reais que possam ser explorados com modelagem matemática e estatística. Sugestões de aplicações são bem-vindas!', 1),
    ('post-mat-ensino', 'mat-ensino', 'mat.helena', 'Compartilhem atividades que tornam funções e geometria mais visuais. Estou montando um pequeno repositório de materiais de apoio.', 6)
)
insert into public.posts (id, author_id, community_id, content, created_at, updated_at)
select
  md5('infocampus-demo-post:' || d.slug)::uuid,
  p.id, c.id, d.content,
  now() - make_interval(days => d.age_days),
  now() - make_interval(days => d.age_days)
from post_data d
join public.profiles p on p.username = d.author_username
join public.communities c on c.slug = d.community_slug
on conflict (id) do nothing;

-- Comentários para dar contexto às conversas no feed.
with comment_data(post_slug, author_username, content) as (
  values
    ('post-cc-algoritmos', 'cc.beatriz', 'Posso ajudar com exercícios de busca, ordenação e análise de complexidade.'),
    ('post-cc-dados', 'bio.isabela', 'Dados de biodiversidade podem render um estudo de caso interessante.'),
    ('post-zoo-bem-estar', 'zoo.pedro', 'Também vale observar acesso à água, conforto térmico e comportamento.'),
    ('post-zoo-forragens', 'bio.vitor', 'Acho que podemos cruzar o tema com espécies nativas e recuperação de áreas.'),
    ('post-qui-titulacao', 'qui.marina', 'Boa ideia! Uma tabela de preparo de soluções também ajuda bastante.'),
    ('post-qui-agua', 'cta.lara', 'Podemos relacionar alguns parâmetros com a qualidade da água usada no processamento.'),
    ('post-bio-campo', 'zoo.ana', 'Seria interessante incluir registros de fauna e observações de comportamento.'),
    ('post-bio-herbario', 'bio.isabela', 'Tenho alguns materiais introdutórios sobre coleta responsável e identificação.'),
    ('post-cta-sensorial', 'qui.julia', 'Posso compartilhar referências sobre preparo de soluções e padronização dos testes.'),
    ('post-cta-boas-praticas', 'bio.leticia', 'A microbiologia ambiental também ajuda a entender os riscos de contaminação.'),
    ('post-mat-modelagem', 'cc.rafael', 'Podemos explorar modelos simples em Python para visualizar os resultados.'),
    ('post-mat-ensino', 'cc.luiza', 'Visualizações interativas podem ajudar bastante na compreensão dos conceitos.')
)
insert into public.comments (id, post_id, author_id, content, created_at)
select
  md5('infocampus-demo-comment:' || d.post_slug)::uuid,
  po.id, p.id, d.content, now() - interval '1 day'
from comment_data d
join public.posts po on po.id = md5('infocampus-demo-post:' || d.post_slug)::uuid
join public.profiles p on p.username = d.author_username
on conflict (id) do nothing;

-- 5. Oportunidades de demonstração: estágio, projeto, bolsa e curso.
-- Os registros não representam editais oficiais; links externos ficam vazios.
with opportunity_data(slug, title, type, description, deadline, author_username) as (
  values
    ('opp-estagio-dev', 'Estágio de desenvolvimento web', 'estagio', 'Oportunidade demonstrativa para estudantes de Ciência da Computação interessados em desenvolvimento frontend, APIs e testes. Carga horária sugerida: 20 horas semanais.', date '2026-12-18', 'cc.luiza'),
    ('opp-estagio-zoo', 'Estágio acadêmico em manejo animal', 'estagio', 'Experiência prática demonstrativa em manejo, observação de comportamento e acompanhamento de rotinas de produção animal.', date '2027-01-15', 'zoo.ana'),
    ('opp-estagio-alimentos', 'Estágio em controle de qualidade de alimentos', 'estagio', 'Atividade demonstrativa voltada a boas práticas, registros de qualidade e acompanhamento de análises físico-químicas e microbiológicas.', date '2027-01-22', 'cta.camila'),
    ('opp-projeto-biodiversidade', 'Projeto: inventário participativo da biodiversidade local', 'projeto', 'Convite demonstrativo para estudantes de Ciências Biológicas e áreas afins contribuírem com registros, organização de dados e educação ambiental.', date '2027-01-20', 'bio.leticia'),
    ('opp-projeto-quimica-agua', 'Projeto: monitoramento de parâmetros da água', 'projeto', 'Projeto acadêmico demonstrativo envolvendo coleta orientada, análises físico-químicas e interpretação de dados ambientais.', date '2027-02-05', 'qui.gabriel'),
    ('opp-projeto-modelagem', 'Projeto interdisciplinar de modelagem matemática', 'projeto', 'Grupo de estudo demonstrativo para modelar problemas de produção, ecologia e processamento de alimentos com métodos matemáticos.', date '2027-02-12', 'mat.nicolas'),
    ('opp-bolsa-pibic-zoo', 'Bolsa de iniciação científica em nutrição animal', 'bolsa', 'Oportunidade fictícia de iniciação científica para estudo de alimentação, desempenho e bem-estar em sistemas de produção animal.', date '2027-01-30', 'zoo.mateus'),
    ('opp-bolsa-pibic-ia', 'Bolsa de pesquisa em inteligência artificial aplicada', 'bolsa', 'Oportunidade fictícia para investigar técnicas de aprendizado de máquina aplicadas a conjuntos de dados acadêmicos e ambientais.', date '2027-02-10', 'cc.rafael'),
    ('opp-bolsa-microbio', 'Bolsa de pesquisa em microbiologia de alimentos', 'bolsa', 'Oportunidade fictícia para apoiar estudos de qualidade microbiológica, conservação e segurança de alimentos.', date '2027-02-18', 'cta.diego'),
    ('opp-curso-python', 'Curso introdutório de Python para análise de dados', 'curso', 'Curso demonstrativo de fundamentos de Python, organização de dados, gráficos e aplicações em problemas científicos. Não exige experiência prévia.', date '2026-12-20', 'cc.beatriz'),
    ('opp-curso-lab', 'Curso de boas práticas e segurança em laboratório', 'curso', 'Formação demonstrativa sobre conduta, equipamentos de proteção, organização, descarte e segurança em laboratórios de ensino.', date '2027-01-25', 'qui.julia'),
    ('opp-curso-sensorial', 'Curso de introdução à análise sensorial de alimentos', 'curso', 'Curso demonstrativo sobre percepção sensorial, planejamento de testes, ficha de avaliação e interpretação inicial de resultados.', date '2027-02-20', 'cta.lara')
)
insert into public.opportunities (
  id, title, type, description, deadline, author_id,
  link, edital_url, attachment_urls, registration_url, created_at
)
select
  md5('infocampus-demo-opportunity:' || d.slug)::uuid,
  d.title, d.type::public.opportunity_type, d.description, d.deadline,
  p.id, null, null, '{}'::text[], null, now() - interval '2 days'
from opportunity_data d
join public.profiles p on p.username = d.author_username
on conflict (id) do nothing;

-- 6. Eventos acadêmicos e feriados.
-- A tabela atual não possui coluna de categoria: o tipo fica explícito no resumo.
with event_data(slug, title, summary, location, starts_at, creator_username) as (
  values
    ('evt-workshop-python', 'Workshop: Python para problemas científicos', 'WORKSHOP · Introdução prática a Python, análise de dados e visualização com exemplos das seis áreas.', 'Laboratório de Informática', timestamptz '2026-12-04 14:00:00-03', 'cc.rafael'),
    ('evt-palestra-bem-estar', 'Palestra: bem-estar e produção animal sustentável', 'PALESTRA · Indicadores de bem-estar, manejo responsável e desafios da produção animal.', 'Auditório do Campus', timestamptz '2026-12-08 09:00:00-03', 'zoo.ana'),
    ('evt-workshop-quimica', 'Workshop: práticas seguras em laboratório de química', 'WORKSHOP · Segurança, preparo de soluções, descarte e boas práticas laboratoriais.', 'Laboratório de Química', timestamptz '2026-12-10 14:00:00-03', 'qui.julia'),
    ('evt-palestra-biodiversidade', 'Palestra: biodiversidade e conservação no Maranhão', 'PALESTRA · Ecossistemas regionais, inventários de espécies e conservação baseada em evidências.', 'Auditório do Campus', timestamptz '2026-12-15 15:00:00-03', 'bio.leticia'),
    ('evt-workshop-alimentos', 'Workshop: desenvolvimento e análise sensorial de alimentos', 'WORKSHOP · Desenvolvimento de produtos, testes sensoriais e controle de qualidade.', 'Laboratório de Alimentos', timestamptz '2026-12-17 14:00:00-03', 'cta.camila'),
    ('evt-palestra-matematica', 'Palestra: matemática aplicada a desafios reais', 'PALESTRA · Modelagem matemática e estatística em problemas ambientais, produtivos e tecnológicos.', 'Sala de Multimídia', timestamptz '2027-01-14 16:00:00-03', 'mat.helena'),
    ('evt-workshop-dados', 'Oficina interdisciplinar: dados para pesquisa', 'OFICINA · Como organizar, explorar e comunicar dados em projetos científicos.', 'Laboratório de Informática', timestamptz '2027-01-21 14:00:00-03', 'cc.beatriz'),
    ('evt-seminario-agua', 'Seminário: água, ambiente e qualidade de alimentos', 'SEMINÁRIO · Relações entre monitoramento ambiental, qualidade da água e segurança de alimentos.', 'Auditório do Campus', timestamptz '2027-01-28 09:00:00-03', 'qui.gabriel'),
    ('evt-roda-pesquisa', 'Roda de conversa: como começar na iniciação científica', 'RODA DE CONVERSA · Planejamento de projetos, orientação, ética e comunicação de resultados.', 'Biblioteca', timestamptz '2027-02-05 15:00:00-03', 'bio.vitor'),
    ('evt-workshop-forragens', 'Workshop: manejo de pastagens e sustentabilidade', 'WORKSHOP · Planejamento forrageiro e práticas sustentáveis em sistemas de produção.', 'Área experimental', timestamptz '2027-02-12 08:30:00-03', 'zoo.mateus'),
    ('holiday-christmas-2026', 'Feriado nacional — Natal', 'FERIADO NACIONAL · Confraternização do Natal. Registro de calendário para demonstração.', null, timestamptz '2026-12-25 00:00:00-03', 'mat.nicolas'),
    ('holiday-new-year-2027', 'Feriado nacional — Confraternização Universal', 'FERIADO NACIONAL · Ano-Novo. Registro de calendário para demonstração.', null, timestamptz '2027-01-01 00:00:00-03', 'mat.nicolas')
)
insert into public.events (id, title, summary, location, starts_at, created_by)
select
  md5('infocampus-demo-event:' || d.slug)::uuid,
  d.title, d.summary, d.location, d.starts_at, p.id
from event_data d
join public.profiles p on p.username = d.creator_username
on conflict (id) do nothing;

-- 7. Notícias relacionadas aos eventos e oportunidades.
with article_data(slug, title, subtitle, content, tags, category_slug, author_username, featured, age_days) as (
  values
    ('noticia-workshop-python', 'Workshop apresenta Python como ferramenta para pesquisa acadêmica', 'Atividade prática conecta computação, matemática e ciências experimentais.', 'O workshop demonstrativo “Python para problemas científicos” propõe uma introdução prática à programação, análise de dados e visualização. A atividade foi pensada para estudantes de Ciência da Computação, Matemática, Química, Biologia, Zootecnia e Ciência e Tecnologia de Alimentos.', array['evento','workshop','python','pesquisa'], 'ciencia-tecnologia', 'cc.luiza', true, 1),
    ('noticia-bem-estar', 'Palestra discute bem-estar animal e produção sustentável', 'Encontro aborda manejo responsável e indicadores de bem-estar.', 'A palestra demonstrativa sobre bem-estar e produção animal sustentável reúne temas de comportamento, ambiência e manejo. O conteúdo interessa especialmente a estudantes de Zootecnia e áreas relacionadas às ciências da vida.', array['evento','zootecnia','bem-estar'], 'ciencias-agrarias', 'zoo.ana', false, 2),
    ('noticia-quimica-lab', 'Oficina reforça segurança e boas práticas em laboratórios', 'Atividade aborda equipamentos de proteção, descarte e organização.', 'A oficina demonstrativa de práticas seguras em laboratório de química apresenta cuidados essenciais para atividades experimentais, preparo de soluções e descarte responsável de resíduos.', array['evento','química','laboratório'], 'ciencias-exatas', 'qui.julia', false, 3),
    ('noticia-biodiversidade', 'Conservação da biodiversidade regional é tema de palestra', 'Discussão aproxima ecologia, inventários e educação ambiental.', 'A palestra demonstrativa sobre biodiversidade e conservação no Maranhão aborda ecossistemas regionais, registros de espécies e a importância de ações de conservação baseadas em evidências.', array['evento','biologia','biodiversidade'], 'ciencias-da-vida', 'bio.leticia', false, 4),
    ('noticia-alimentos-sensorial', 'Workshop aproxima estudantes do desenvolvimento de alimentos', 'Análise sensorial e qualidade estão entre os temas da atividade.', 'O workshop demonstrativo de desenvolvimento e análise sensorial de alimentos apresenta etapas de planejamento de testes, avaliação de produtos e controle de qualidade.', array['evento','alimentos','análise sensorial'], 'alimentos', 'cta.camila', false, 5),
    ('noticia-matematica-aplicada', 'Palestra mostra aplicações da matemática em diferentes áreas', 'Modelagem e estatística conectam problemas científicos.', 'A palestra demonstrativa sobre matemática aplicada apresenta exemplos de modelagem e estatística em desafios ambientais, produtivos e tecnológicos, estimulando a colaboração entre cursos.', array['evento','matemática','modelagem'], 'ciencias-exatas', 'mat.helena', false, 6),
    ('noticia-estagio-dev', 'InfoCampus destaca oportunidade demonstrativa de estágio em desenvolvimento web', 'Vaga de exemplo voltada a estudantes de computação.', 'A oportunidade fictícia de estágio em desenvolvimento web foi cadastrada para demonstrar o mural de oportunidades. O exemplo apresenta atividades de frontend, APIs e testes. Não se trata de vaga aberta por uma empresa real.', array['oportunidade','estágio','computação'], 'ciencia-tecnologia', 'cc.beatriz', false, 1),
    ('noticia-projeto-biodiversidade', 'Projeto de inventário participativo estimula colaboração entre cursos', 'Ciências Biológicas e áreas afins podem contribuir com dados.', 'O projeto fictício de inventário participativo propõe organizar registros de biodiversidade local e materiais de educação ambiental. A proposta demonstra como oportunidades de pesquisa podem aproximar diferentes formações.', array['oportunidade','projeto','biologia'], 'pesquisa-extensao', 'bio.vitor', false, 2),
    ('noticia-bolsa-nutricao', 'Exemplo de bolsa aproxima pesquisa e nutrição animal', 'Atividade demonstrativa sobre alimentação e desempenho animal.', 'A bolsa fictícia de iniciação científica em nutrição animal foi incluída para demonstrar o cadastro de oportunidades acadêmicas. Os dados não correspondem a edital oficial nem a processo seletivo vigente.', array['oportunidade','bolsa','zootecnia'], 'ciencias-agrarias', 'zoo.pedro', false, 3),
    ('noticia-curso-python', 'Curso introdutório de Python integra programação e análise de dados', 'Formação demonstrativa voltada a estudantes de diferentes áreas.', 'O curso fictício de Python apresenta fundamentos de programação, organização de dados e construção de gráficos. O exemplo mostra como cursos livres podem aparecer no mural de oportunidades.', array['oportunidade','curso','computação'], 'ciencia-tecnologia', 'cc.rafael', true, 4),
    ('noticia-projeto-agua', 'Projeto demonstrativo conecta química ambiental e qualidade da água', 'Análises físico-químicas podem apoiar estudos interdisciplinares.', 'A oportunidade fictícia de monitoramento de parâmetros da água apresenta uma proposta de coleta orientada, análise físico-química e interpretação de dados ambientais, com possíveis conexões com Biologia e Ciência e Tecnologia de Alimentos.', array['oportunidade','projeto','química','ambiente'], 'ciencias-exatas', 'qui.gabriel', false, 5),
    ('noticia-curso-seguranca-alimentos', 'Curso de boas práticas destaca segurança em laboratório e alimentos', 'Formação demonstrativa aproxima química, biologia e tecnologia de alimentos.', 'O curso fictício de boas práticas e segurança em laboratório aborda conduta, equipamentos de proteção, organização e descarte. O conteúdo também dialoga com rotinas de qualidade e segurança dos alimentos.', array['oportunidade','curso','segurança','alimentos'], 'alimentos', 'cta.lara', false, 6)
)
insert into public.articles (
  id, title, slug, subtitle, content, tags, featured, published,
  author_id, category_id, created_at
)
select
  md5('infocampus-demo-article:' || d.slug)::uuid,
  d.title, d.slug, d.subtitle, d.content, d.tags, d.featured, true,
  p.id, c.id, now() - make_interval(days => d.age_days)
from article_data d
join public.profiles p on p.username = d.author_username
join public.categories c on c.slug = d.category_slug
on conflict (slug) do update
set title = excluded.title,
    subtitle = excluded.subtitle,
    content = excluded.content,
    tags = excluded.tags,
    featured = excluded.featured,
    published = true,
    author_id = excluded.author_id,
    category_id = excluded.category_id;

-- 8. Amizades aceitas entre estudantes de cursos diferentes.
with friendship_data(requester_username, recipient_username) as (
  values
    ('cc.luiza','zoo.ana'), ('cc.rafael','qui.gabriel'), ('cc.beatriz','bio.isabela'),
    ('zoo.mateus','cta.camila'), ('zoo.pedro','mat.nicolas'), ('qui.julia','bio.leticia'),
    ('qui.marina','cta.lara'), ('bio.vitor','mat.helena'), ('cta.diego','cc.rafael'),
    ('mat.igor','qui.gabriel'), ('bio.isabela','zoo.ana'), ('cta.camila','mat.nicolas')
)
insert into public.friend_requests (id, requester_id, recipient_id, status, created_at)
select
  md5('infocampus-demo-friend:' || d.requester_username || ':' || d.recipient_username)::uuid,
  a.id, b.id, 'accepted', now() - interval '7 days'
from friendship_data d
join public.profiles a on a.username = d.requester_username
join public.profiles b on b.username = d.recipient_username
on conflict (requester_id, recipient_id) do nothing;

-- 9. Conversas demonstrativas entre estudantes.
with message_data(slug, sender_username, recipient_username, content, age_minutes, was_read) as (
  values
    ('msg-01','cc.luiza','zoo.ana','Oi, Ana! Vi seu comentário sobre bem-estar animal. Podemos conversar sobre como organizar os dados do projeto?', 180, true),
    ('msg-02','zoo.ana','cc.luiza','Claro! Acho que uma planilha bem estruturada já ajuda bastante. Podemos pensar em uma forma de visualizar os indicadores.', 175, true),
    ('msg-03','cc.rafael','qui.gabriel','Gabriel, estou procurando dados para testar um modelo simples. Você tem referências sobre monitoramento da água?', 160, true),
    ('msg-04','qui.gabriel','cc.rafael','Tenho algumas ideias de parâmetros físico-químicos. Podemos montar um exemplo interdisciplinar.', 155, false),
    ('msg-05','cc.beatriz','bio.isabela','Isabela, achei interessante a proposta de inventário de espécies. Vocês pretendem organizar os registros em uma base?', 140, true),
    ('msg-06','bio.isabela','cc.beatriz','Sim! Uma ferramenta simples de cadastro e visualização seria muito útil.', 135, true),
    ('msg-07','zoo.mateus','cta.camila','Camila, você sabe se existe material sobre aproveitamento de subprodutos agroindustriais na alimentação animal?', 120, true),
    ('msg-08','cta.camila','zoo.mateus','Podemos procurar referências em tecnologia de alimentos e discutir possibilidades de aplicação.', 115, false),
    ('msg-09','zoo.pedro','mat.nicolas','Nicolas, queria entender melhor como usar estatística para comparar resultados de produção.', 100, true),
    ('msg-10','mat.nicolas','zoo.pedro','Podemos começar com estatística descritiva e depois avaliar qual teste faz sentido para os dados.', 95, true),
    ('msg-11','qui.julia','bio.leticia','Letícia, a palestra de biodiversidade parece ótima. Você vai participar?', 80, true),
    ('msg-12','bio.leticia','qui.julia','Vou sim! Acho que a discussão sobre conservação pode render boas ideias para projetos.', 75, false),
    ('msg-13','qui.marina','cta.lara','Lara, podemos trocar materiais sobre segurança em laboratório e controle de qualidade?', 60, true),
    ('msg-14','cta.lara','qui.marina','Com certeza. Os temas se complementam bastante!', 55, true),
    ('msg-15','bio.vitor','mat.helena','Helena, estou procurando atividades de matemática para trabalhar dados de campo.', 40, true),
    ('msg-16','mat.helena','bio.vitor','Podemos criar uma atividade com tabelas, gráficos e interpretação de dados de biodiversidade.', 35, false),
    ('msg-17','cta.diego','cc.rafael','Rafael, seria interessante desenvolver uma ferramenta para registrar etapas de boas práticas.', 20, true),
    ('msg-18','cc.rafael','cta.diego','Boa ideia! Posso ajudar a pensar em um protótipo simples para organizar os registros.', 15, false)
)
insert into public.messages (id, sender_id, recipient_id, content, read, created_at)
select
  md5('infocampus-demo-message:' || d.slug)::uuid,
  s.id, r.id, d.content, d.was_read,
  now() - make_interval(mins => d.age_minutes)
from message_data d
join public.profiles s on s.username = d.sender_username
join public.profiles r on r.username = d.recipient_username
on conflict (id) do nothing;

-- 10. Curtidas nas publicações para que o feed não pareça vazio.
insert into public.post_likes (post_id, user_id, created_at)
select po.id, p.id, now() - interval '1 day'
from public.posts po
join public.communities c on c.id = po.community_id
join public.profiles p on p.course = case
  when c.slug like 'cc-%' then 'Ciência da Computação'
  when c.slug like 'zoo-%' then 'Zootecnia'
  when c.slug like 'qui-%' then 'Química'
  when c.slug like 'bio-%' then 'Ciências Biológicas'
  when c.slug like 'cta-%' then 'Ciência e Tecnologia de Alimentos'
  when c.slug like 'mat-%' then 'Matemática'
end
where po.id in (
  select md5('infocampus-demo-post:' || slug)::uuid
  from (values
    ('post-cc-algoritmos'), ('post-cc-dados'),
    ('post-zoo-bem-estar'), ('post-zoo-forragens'),
    ('post-qui-titulacao'), ('post-qui-agua'),
    ('post-bio-campo'), ('post-bio-herbario'),
    ('post-cta-sensorial'), ('post-cta-boas-praticas'),
    ('post-mat-modelagem'), ('post-mat-ensino')
  ) as demo_posts(slug)
)
  and p.id <> po.author_id
on conflict (post_id, user_id) do nothing;

commit;

-- Resumo para conferência após a execução:
select 'perfis_demo' as item, count(*)::int as total
from public.profiles
where username in (
  'cc.luiza','cc.rafael','cc.beatriz','zoo.mateus','zoo.ana','zoo.pedro',
  'qui.julia','qui.gabriel','qui.marina','bio.leticia','bio.vitor','bio.isabela',
  'cta.camila','cta.diego','cta.lara','mat.nicolas','mat.helena','mat.igor'
)
union all
select 'comunidades_demo', count(*)::int from public.communities where slug in (
  'cc-devlab','cc-dados-ia','zoo-manejo','zoo-nutricao',
  'qui-laboratorio','qui-ambiental','bio-biodiversidade','bio-ecologia',
  'cta-tecnologia','cta-seguranca','mat-aplicada','mat-ensino'
)
union all
select 'oportunidades_demo', count(*)::int from public.opportunities where id in (select md5('infocampus-demo-opportunity:' || slug)::uuid from (values
  ('opp-estagio-dev'),('opp-estagio-zoo'),('opp-estagio-alimentos'),('opp-projeto-biodiversidade'),('opp-projeto-quimica-agua'),('opp-projeto-modelagem'),('opp-bolsa-pibic-zoo'),('opp-bolsa-pibic-ia'),('opp-bolsa-microbio'),('opp-curso-python'),('opp-curso-lab'),('opp-curso-sensorial')
) as x(slug))
union all
select 'eventos_demo', count(*)::int from public.events where id in (select md5('infocampus-demo-event:' || slug)::uuid from (values
  ('evt-workshop-python'),('evt-palestra-bem-estar'),('evt-workshop-quimica'),('evt-palestra-biodiversidade'),('evt-workshop-alimentos'),('evt-palestra-matematica'),('evt-workshop-dados'),('evt-seminario-agua'),('evt-roda-pesquisa'),('evt-workshop-forragens'),('holiday-christmas-2026'),('holiday-new-year-2027')
) as x(slug));
