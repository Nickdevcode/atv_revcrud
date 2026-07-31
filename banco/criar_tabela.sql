USE alunos_filmes03TB;

CREATE TABLE IF NOT EXISTS filmes_NicolasCarvalho (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(150) NOT NULL,
  genre      VARCHAR(60)  NOT NULL,
  duration   INT          NOT NULL,
  age_rating VARCHAR(10)  NOT NULL
);

INSERT INTO filmes_NicolasCarvalho (title, genre, duration, age_rating) VALUES
  ('O Poderoso Chefão',                       'Drama',             175, '14'),
  ('Interestelar',                            'Ficção Científica', 169, '10'),
  ('Matrix',                                  'Ficção Científica', 136, '14'),
  ('Cidade de Deus',                          'Drama',             130, '18'),
  ('O Senhor dos Anéis: A Sociedade do Anel', 'Fantasia',          178, '12'),
  ('Toy Story',                               'Animação',           81, 'Livre'),
  ('Coringa',                                 'Suspense',          122, '16'),
  ('Parasita',                                'Suspense',          132, '16'),
  ('Vingadores: Ultimato',                    'Ação',              181, '12'),
  ('Pulp Fiction: Tempo de Violência',        'Crime',             154, '18'),
  ('A Origem',                                'Ficção Científica', 148, '14'),
  ('Divertida Mente',                         'Animação',           95, 'Livre'),
  ('O Auto da Compadecida',                   'Comédia',           104, '12'),
  ('Tropa de Elite',                          'Ação',              115, '16'),
  ('Homem-Aranha: Através do Aranhaverso',    'Animação',          140, '10');

SELECT * FROM filmes_NicolasCarvalho;
