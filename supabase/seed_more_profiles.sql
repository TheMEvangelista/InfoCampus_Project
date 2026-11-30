-- InfoCampus | Seed de Expansão de Perfis Acadêmicos, Comunidades, Amizades e Interações
-- Cria 5 novos perfis por curso (30 novos estudantes) com distribuição equilibrada entre moças e rapazes,
-- vincula-os às comunidades dos seus respectivos cursos, cria amizades (friend_requests),
-- cria posts contextuais de alguns perfis em suas comunidades, comentários e curtidas.

begin;

-- 1. Novos estudantes (5 por curso, alternando moças e rapazes)
with new_students(username, full_name, course, cohort, bio, avatar_url, gender) as (
  values
    -- Ciência da Computação (3 rapazes, 2 moças)
    ('cc.bruno', 'Bruno Farias', 'Ciência da Computação', '2024.2', 'Focado em desenvolvimento backend, microsserviços e computação em nuvem.', 'https://i.pravatar.cc/300?img=60', 'masculino'),
    ('cc.clarice', 'Clarice Mendes', 'Ciência da Computação', '2023.1', 'Pesquisadora em visão computacional, deep learning e robótica educacional.', 'https://i.pravatar.cc/300?img=32', 'feminino'),
    ('cc.thiago', 'Thiago Silveira', 'Ciência da Computação', '2024.1', 'Entusiasta de segurança ofensiva, redes e sistemas distribuídos.', 'https://i.pravatar.cc/300?img=68', 'masculino'),
    ('cc.mariana', 'Mariana Siqueira', 'Ciência da Computação', '2025.1', 'Explorando UI/UX design, React, front-end moderno e acessibilidade web.', 'https://i.pravatar.cc/300?img=26', 'feminino'),
    ('cc.lucas', 'Lucas Pinheiro', 'Ciência da Computação', '2023.2', 'Desenvolvedor mobile com Flutter e Kotlin, fã de arquitetura limpa.', 'https://i.pravatar.cc/300?img=53', 'masculino'),

    -- Zootecnia (2 rapazes, 3 moças)
    ('zoo.camila', 'Camila Antunes', 'Zootecnia', '2024.2', 'Pesquisa reprodução animal, biotecnologia de embriões e inseminação artificial.', 'https://i.pravatar.cc/300?img=29', 'feminino'),
    ('zoo.rodrigo', 'Rodrigo Valente', 'Zootecnia', '2023.1', 'Interessado em avicultura e suinocultura com foco em biosseguridade e ambiência.', 'https://i.pravatar.cc/300?img=59', 'masculino'),
    ('zoo.fernanda', 'Fernanda Teles', 'Zootecnia', '2024.1', 'Estudo qualidade de carne, processamento de derivados e bem-estar animal.', 'https://i.pravatar.cc/300?img=24', 'feminino'),
    ('zoo.felipe', 'Felipe Guimarães', 'Zootecnia', '2025.1', 'Curioso por zootecnia de precisão, sensores no campo e automação da ordenha.', 'https://i.pravatar.cc/300?img=57', 'masculino'),
    ('zoo.bianca', 'Bianca Morais', 'Zootecnia', '2023.2', 'Apaixonada por equideocultura, manejo sustentável de pastagens e forragicultura.', 'https://i.pravatar.cc/300?img=38', 'feminino'),

    -- Química (3 rapazes, 2 moças)
    ('qui.andre', 'André Vasconcelos', 'Química', '2024.2', 'Estudante de química inorgânica, síntese de complexos metálicos e catálise.', 'https://i.pravatar.cc/300?img=69', 'masculino'),
    ('qui.carolina', 'Carolina Meireles', 'Química', '2023.1', 'Pesquisa em química orgânica, extração de óleos essenciais e produtos naturais.', 'https://i.pravatar.cc/300?img=23', 'feminino'),
    ('qui.marcelo', 'Marcelo Fontes', 'Química', '2024.1', 'Interesse em química de polímeros, biomateriais e processos de reciclagem.', 'https://i.pravatar.cc/300?img=67', 'masculino'),
    ('qui.patricia', 'Patrícia Nogueira', 'Química', '2025.1', 'Explorando físico-química, espectroscopia e modelagem molecular.', 'https://i.pravatar.cc/300?img=20', 'feminino'),
    ('qui.leonardo', 'Leonardo Dantas', 'Química', '2023.2', 'Focado em controle de qualidade industrial e química forense.', 'https://i.pravatar.cc/300?img=56', 'masculino'),

    -- Ciências Biológicas (2 rapazes, 3 moças)
    ('bio.raquel', 'Raquel Peixoto', 'Ciências Biológicas', '2024.2', 'Pesquisa em herpetologia, conservação de anfíbios e ecologia de riachos.', 'https://i.pravatar.cc/300?img=31', 'feminino'),
    ('bio.arthur', 'Arthur Miranda', 'Ciências Biológicas', '2023.1', 'Interessado em ornitologia, anilhamento de aves e bioacústica no cerrado.', 'https://i.pravatar.cc/300?img=52', 'masculino'),
    ('bio.debora', 'Débora Vasques', 'Ciências Biológicas', '2024.1', 'Estudo microbiologia aquática, qualidade de corpos hídricos e bioindicadores.', 'https://i.pravatar.cc/300?img=25', 'feminino'),
    ('bio.samuel', 'Samuel Bezerra', 'Ciências Biológicas', '2025.1', 'Curioso por entomologia agrícola, controle biológico de pragas e polinizadores.', 'https://i.pravatar.cc/300?img=54', 'masculino'),
    ('bio.aline', 'Aline Castelo', 'Ciências Biológicas', '2023.2', 'Apaixonada por botânica estrutural, etnobotânica e conservação de manguezais.', 'https://i.pravatar.cc/300?img=36', 'feminino'),

    -- Ciência e Tecnologia de Alimentos (3 rapazes, 2 moças)
    ('cta.murilo', 'Murilo Pacheco', 'Ciência e Tecnologia de Alimentos', '2024.2', 'Focado em desenvolvimento de bebidas fermentadas e tecnologia de cervejaria.', 'https://i.pravatar.cc/300?img=65', 'masculino'),
    ('cta.vanessa', 'Vanessa Prado', 'Ciência e Tecnologia de Alimentos', '2023.1', 'Pesquisa em embalagens biodegradáveis ativas e extensão de vida útil de frutos.', 'https://i.pravatar.cc/300?img=35', 'feminino'),
    ('cta.danilo', 'Danilo Macedo', 'Ciência e Tecnologia de Alimentos', '2024.1', 'Interesse em processamento térmico, pasteurização e esterilização industrial.', 'https://i.pravatar.cc/300?img=51', 'masculino'),
    ('cta.renata', 'Renata Queiroz', 'Ciência e Tecnologia de Alimentos', '2025.1', 'Explorando reologia de alimentos, formulação de sobremesas funcionais e aditivos.', 'https://i.pravatar.cc/300?img=21', 'feminino'),
    ('cta.caio', 'Caio Azevedo', 'Ciência e Tecnologia de Alimentos', '2023.2', 'Focado em auditoria de qualidade, HACCP/APPCC e certificações de alimentos.', 'https://i.pravatar.cc/300?img=58', 'masculino'),

    -- Matemática (2 rapazes, 3 moças)
    ('mat.lorena', 'Lorena Esteves', 'Matemática', '2024.2', 'Pesquisa em combinatória, teoria dos grafos e otimização de rotas.', 'https://i.pravatar.cc/300?img=30', 'feminino'),
    ('mat.vinicius', 'Vinícius Tavares', 'Matemática', '2023.1', 'Gosto de equações diferenciais aplicadas à física e simulação de fluidos.', 'https://i.pravatar.cc/300?img=70', 'masculino'),
    ('mat.sabrina', 'Sabrina Cunha', 'Matemática', '2024.1', 'Interesse em criptografia matemática, álgebra linear e computação quântica.', 'https://i.pravatar.cc/300?img=27', 'feminino'),
    ('mat.gustavo', 'Gustavo Paiva', 'Matemática', '2025.1', 'Explorando probabilidade, inferência Bayesiana e ciência atuarial.', 'https://i.pravatar.cc/300?img=61', 'masculino'),
    ('mat.thalita', 'Thalita Rocha', 'Matemática', '2023.2', 'Foco em história da matemática e desenvolvimento de jogos matemáticos pedagógicos.', 'https://i.pravatar.cc/300?img=37', 'feminino')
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
  now() - interval '20 days',
  now() - interval '20 days',
  false,
  false
from new_students s
on conflict (id) do nothing;

-- 2. Atualiza dados acadêmicos nos perfis correspondentes
with new_students(username, course, cohort, bio) as (
  values
    ('cc.bruno', 'Ciência da Computação', '2024.2', 'Focado em desenvolvimento backend, microsserviços e computação em nuvem.'),
    ('cc.clarice', 'Ciência da Computação', '2023.1', 'Pesquisadora em visão computacional, deep learning e robótica educacional.'),
    ('cc.thiago', 'Ciência da Computação', '2024.1', 'Entusiasta de segurança ofensiva, redes e sistemas distribuídos.'),
    ('cc.mariana', 'Ciência da Computação', '2025.1', 'Explorando UI/UX design, React, front-end moderno e acessibilidade web.'),
    ('cc.lucas', 'Ciência da Computação', '2023.2', 'Desenvolvedor mobile com Flutter e Kotlin, fã de arquitetura limpa.'),

    ('zoo.camila', 'Zootecnia', '2024.2', 'Pesquisa reprodução animal, biotecnologia de embriões e inseminação artificial.'),
    ('zoo.rodrigo', 'Zootecnia', '2023.1', 'Interessado em avicultura e suinocultura com foco em biosseguridade e ambiência.'),
    ('zoo.fernanda', 'Zootecnia', '2024.1', 'Estudo qualidade de carne, processamento de derivados e bem-estar animal.'),
    ('zoo.felipe', 'Zootecnia', '2025.1', 'Curioso por zootecnia de precisão, sensores no campo e automação da ordenha.'),
    ('zoo.bianca', 'Zootecnia', '2023.2', 'Apaixonada por equideocultura, manejo sustentável de pastagens e forragicultura.'),

    ('qui.andre', 'Química', '2024.2', 'Estudante de química inorgânica, síntese de complexos metálicos e catálise.'),
    ('qui.carolina', 'Química', '2023.1', 'Pesquisa em química orgânica, extração de óleos essenciais e produtos naturais.'),
    ('qui.marcelo', 'Química', '2024.1', 'Interesse em química de polímeros, biomateriais e processos de reciclagem.'),
    ('qui.patricia', 'Química', '2025.1', 'Explorando físico-química, espectroscopia e modelagem molecular.'),
    ('qui.leonardo', 'Química', '2023.2', 'Focado em controle de qualidade industrial e química forense.'),

    ('bio.raquel', 'Ciências Biológicas', '2024.2', 'Pesquisa em herpetologia, conservação de anfíbios e ecologia de riachos.'),
    ('bio.arthur', 'Ciências Biológicas', '2023.1', 'Interessado em ornitologia, anilhamento de aves e bioacústica no cerrado.'),
    ('bio.debora', 'Ciências Biológicas', '2024.1', 'Estudo microbiologia aquática, qualidade de corpos hídricos e bioindicadores.'),
    ('bio.samuel', 'Ciências Biológicas', '2025.1', 'Curioso por entomologia agrícola, controle biológico de pragas e polinizadores.'),
    ('bio.aline', 'Ciências Biológicas', '2023.2', 'Apaixonada por botânica estrutural, etnobotânica e conservação de manguezais.'),

    ('cta.murilo', 'Ciência e Tecnologia de Alimentos', '2024.2', 'Focado em desenvolvimento de bebidas fermentadas e tecnologia de cervejaria.'),
    ('cta.vanessa', 'Ciência e Tecnologia de Alimentos', '2023.1', 'Pesquisa em embalagens biodegradáveis ativas e extensão de vida útil de frutos.'),
    ('cta.danilo', 'Ciência e Tecnologia de Alimentos', '2024.1', 'Interesse em processamento térmico, pasteurização e esterilização industrial.'),
    ('cta.renata', 'Ciência e Tecnologia de Alimentos', '2025.1', 'Explorando reologia de alimentos, formulação de sobremesas funcionais e aditivos.'),
    ('cta.caio', 'Ciência e Tecnologia de Alimentos', '2023.2', 'Focado em auditoria de qualidade, HACCP/APPCC e certificações de alimentos.'),

    ('mat.lorena', 'Matemática', '2024.2', 'Pesquisa em combinatória, teoria dos grafos e otimização de rotas.'),
    ('mat.vinicius', 'Matemática', '2023.1', 'Gosto de equações diferenciais aplicadas à física e simulação de fluidos.'),
    ('mat.sabrina', 'Matemática', '2024.1', 'Interesse em criptografia matemática, álgebra linear e computação quântica.'),
    ('mat.gustavo', 'Matemática', '2025.1', 'Explorando probabilidade, inferência Bayesiana e ciência atuarial.'),
    ('mat.thalita', 'Matemática', '2023.2', 'Foco em história da matemática e desenvolvimento de jogos matemáticos pedagógicos.')
)
update public.profiles p
set course = s.course,
    cohort = s.cohort,
    bio = s.bio,
    links = '[]'::jsonb
from new_students s
where p.username = s.username;

-- 3. Adiciona todos os perfis às comunidades dos seus respectivos cursos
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

-- 4. Criação de amizades entre os novos perfis e com os perfis anteriores (tanto intra quanto inter-cursos)
with new_friendships(u1, u2) as (
  values
    -- Ciência da Computação
    ('cc.bruno', 'cc.clarice'),
    ('cc.clarice', 'cc.luiza'),
    ('cc.thiago', 'cc.rafael'),
    ('cc.mariana', 'cc.beatriz'),
    ('cc.lucas', 'cc.bruno'),
    ('cc.clarice', 'mat.sabrina'),
    ('cc.bruno', 'cta.murilo'),

    -- Zootecnia
    ('zoo.camila', 'zoo.fernanda'),
    ('zoo.rodrigo', 'zoo.mateus'),
    ('zoo.fernanda', 'zoo.ana'),
    ('zoo.felipe', 'zoo.pedro'),
    ('zoo.bianca', 'zoo.camila'),
    ('zoo.camila', 'bio.debora'),
    ('zoo.rodrigo', 'cta.danilo'),

    -- Química
    ('qui.andre', 'qui.carolina'),
    ('qui.carolina', 'qui.julia'),
    ('qui.marcelo', 'qui.gabriel'),
    ('qui.patricia', 'qui.marina'),
    ('qui.leonardo', 'qui.andre'),
    ('qui.carolina', 'cta.vanessa'),
    ('qui.marcelo', 'mat.vinicius'),

    -- Ciências Biológicas
    ('bio.raquel', 'bio.arthur'),
    ('bio.arthur', 'bio.vitor'),
    ('bio.debora', 'bio.leticia'),
    ('bio.samuel', 'bio.isabela'),
    ('bio.aline', 'bio.raquel'),
    ('bio.arthur', 'zoo.bianca'),
    ('bio.debora', 'qui.patricia'),

    -- Ciência e Tecnologia de Alimentos
    ('cta.murilo', 'cta.vanessa'),
    ('cta.vanessa', 'cta.camila'),
    ('cta.danilo', 'cta.diego'),
    ('cta.renata', 'cta.lara'),
    ('cta.caio', 'cta.murilo'),
    ('cta.vanessa', 'qui.carolina'),
    ('cta.murilo', 'cc.lucas'),

    -- Matemática
    ('mat.lorena', 'mat.vinicius'),
    ('mat.vinicius', 'mat.nicolas'),
    ('mat.sabrina', 'mat.helena'),
    ('mat.gustavo', 'mat.igor'),
    ('mat.thalita', 'mat.lorena'),
    ('mat.sabrina', 'cc.thiago'),
    ('mat.lorena', 'bio.aline')
)
insert into public.friend_requests (id, requester_id, recipient_id, status, created_at)
select
  md5('infocampus-friendship:' || f.u1 || ':' || f.u2)::uuid,
  p1.id, p2.id, 'accepted', now() - interval '5 days'
from new_friendships f
join public.profiles p1 on p1.username = f.u1
join public.profiles p2 on p2.username = f.u2
on conflict (requester_id, recipient_id) do nothing;

-- 5. Novas publicações no feed das comunidades
with new_posts(slug, community_slug, author_username, content, age_hours) as (
  values
    ('post-cc-microsservicos', 'cc-devlab', 'cc.bruno', 'Iniciando testes com mensageria e RabbitMQ para comunicação assíncrona entre microsserviços. Vale a pena utilizar em projetos acadêmicos ou gRPC seria mais direto?', 14),
    ('post-cc-visao-computacional', 'cc-dados-ia', 'cc.clarice', 'Treinando uma rede convolucional simples (YOLOv8) para identificação de pragas em folhas. Se alguém da Biologia ou Agrárias tiver imagens rotuladas, vamos integrar os estudos!', 20),
    ('post-zoo-biotec-embrioes', 'zoo-manejo', 'zoo.camila', 'Avanços recentes na aspiração folicular e fecundação in vitro em bovinos demonstram um ganho genético impressionante no rebanho. Alguém acompanhando as pesquisas?', 18),
    ('post-zoo-suinocultura', 'zoo-nutricao', 'zoo.rodrigo', 'Ajuste fino na relação lisina digestível e energia metabolizável para leitões em fase de creche: ganhos de conversão alimentar visíveis em 21 dias.', 28),
    ('post-qui-organica-extracao', 'qui-laboratorio', 'qui.carolina', 'Finalizamos a extração por hidrodestilação do óleo essencial de capim-santo no laboratório de Química. Rendimento dentro do esperado e perfil aromático excelente!', 12),
    ('post-qui-biopolimeros', 'qui-ambiental', 'qui.marcelo', 'Desenvolvendo filmes plásticos biodegradáveis à base de amido de mandioca e glicerol. O desafio atual é aumentar a resistência mecânica à umidade.', 36),
    ('post-bio-herpeto', 'bio-biodiversidade', 'bio.raquel', 'Registro noturno fantástico de anfíbios anuros em área de mata de galeria. Conseguimos catalogar 8 espécies diferentes em apenas duas horas de amostragem!', 10),
    ('post-bio-bioindicadores', 'bio-ecologia', 'bio.debora', 'Utilizando macroinvertebrados bentônicos como bioindicadores da qualidade da água. O índice biótico confirmou excelente integridade no trecho amostrado.', 24),
    ('post-cta-cervejaria', 'cta-tecnologia', 'cta.murilo', 'Análise físico-química e sensorial de uma cerveja artesanal experimental produzida com adição de polpa de bacuri. Acidez equilibrada e notas frutadas bem marcantes!', 16),
    ('post-cta-embalagens', 'cta-seguranca', 'cta.vanessa', 'Testando revestimentos antimicrobianos naturais aplicados a maçãs e mangas cortadas para redução da carga de bolores e leveduras em refrigeração.', 30),
    ('post-mat-grafos', 'mat-aplicada', 'mat.lorena', 'Aplicando algoritmos de Dijkstra e A* para roteamento ótimo de transporte dentro do perímetro universitário. A visualização dos grafos ficou bem intuitiva!', 8),
    ('post-mat-criptografia', 'mat-aplicada', 'mat.sabrina', 'Estudando curvas elípticas sobre corpos finitos e a matemática por trás dos protocolos de assinatura digital modernos (ECDSA e Ed25519). Fascinante!', 22)
)
insert into public.posts (id, author_id, community_id, content, created_at, updated_at)
select
  md5('infocampus-new-post:' || np.slug)::uuid,
  p.id, c.id, np.content,
  now() - make_interval(hours => np.age_hours),
  now() - make_interval(hours => np.age_hours)
from new_posts np
join public.profiles p on p.username = np.author_username
join public.communities c on c.slug = np.community_slug
on conflict (id) do nothing;

-- 6. Comentários para enriquecer os novos posts
with new_comments(post_slug, author_username, content) as (
  values
    ('post-cc-microsservicos', 'cc.thiago', 'Para comunicação interna e de alta vazão, gRPC é imbatível. Mas RabbitMQ brilha quando você precisa de filas persistentes e tolerância a falhas!'),
    ('post-cc-visao-computacional', 'bio.samuel', 'Temos várias fotos de lagartas e besouros polinizadores catalogadas no laboratório de entomologia. Podemos compartilhar!'),
    ('post-zoo-biotec-embrioes', 'zoo.fernanda', 'Fundamental também monitorar a taxa de prenhez pós-transferência e a sanidade das receptoras!'),
    ('post-qui-organica-extracao', 'cta.lara', 'Esse óleo essencial de capim-santo tem potencial como aromatizante natural ou conservante em bebidas!'),
    ('post-qui-biopolimeros', 'qui.patricia', 'Tente adicionar nanoargila ou quitosana como agente de reforço para diminuir a permeabilidade ao vapor d’água.'),
    ('post-bio-herpeto', 'bio.vitor', 'Parabéns pelos registros! Se tiverem as gravações das vocalizações, podemos incluir no acervo sonoro.'),
    ('post-cta-cervejaria', 'cta.danilo', 'Sensacional! O bacuri traz uma complexidade bem interessante de ésteres na fermentação.'),
    ('post-mat-grafos', 'cc.lucas', 'Muito bom, Lorena! Se precisar de uma interface web para renderizar a malha viária, posso ajudar a conectar com o Leaflet.')
)
insert into public.comments (id, post_id, author_id, content, created_at)
select
  md5('infocampus-new-comment:' || nc.post_slug || ':' || nc.author_username)::uuid,
  po.id, p.id, nc.content, now() - interval '6 hours'
from new_comments nc
join public.posts po on po.id = md5('infocampus-new-post:' || nc.post_slug)::uuid
join public.profiles p on p.username = nc.author_username
on conflict (id) do nothing;

-- 7. Curtidas distribuídas nas novas publicações
with post_slugs(slug) as (
  values
    ('post-cc-microsservicos'), ('post-cc-visao-computacional'),
    ('post-zoo-biotec-embrioes'), ('post-zoo-suinocultura'),
    ('post-qui-organica-extracao'), ('post-qui-biopolimeros'),
    ('post-bio-herpeto'), ('post-bio-bioindicadores'),
    ('post-cta-cervejaria'), ('post-cta-embalagens'),
    ('post-mat-grafos'), ('post-mat-criptografia')
)
insert into public.post_likes (post_id, user_id, created_at)
select po.id, p.id, now() - interval '4 hours'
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
where po.id in (select md5('infocampus-new-post:' || slug)::uuid from post_slugs)
  and p.id <> po.author_id
on conflict (post_id, user_id) do nothing;

commit;
