BEGIN;
INSERT INTO Videojuego_Categoria(id_videojuego,id_categoria)
SELECT v.id_videojuego,c.id_categoria FROM (VALUES
  ('Phasmophobia','Terror'),('Phasmophobia','Multijugador'),
  ('Sid Meier''s Civilization VI','Estrategia'),('Sid Meier''s Civilization VI','Simulación'),
  ('Counter-Strike 2','Shooter'),('Counter-Strike 2','Multijugador'),
  ('Dota 2','Estrategia'),('Dota 2','Multijugador'),
  ('No Man''s Sky','Aventura'),('No Man''s Sky','Supervivencia'),('No Man''s Sky','Sandbox'),
  ('Dead by Daylight','Terror'),('Dead by Daylight','Multijugador'),
  ('Apex Legends','Shooter'),('Apex Legends','Multijugador')
) AS metadatos(juego,genero)
JOIN Videojuego v ON v.nombre=metadatos.juego
JOIN Categoria c ON c.nombre_ctg=metadatos.genero
ON CONFLICT DO NOTHING;

INSERT INTO Videojuego_Etiqueta(id_videojuego,id_etiqueta)
SELECT v.id_videojuego,e.id_etiqueta FROM (VALUES
  ('Red Dead Redemption 2','Mundo abierto'),('Red Dead Redemption 2','Historia'),
  ('Elden Ring','Soulslike'),('Elden Ring','Fantasía'),('Cyberpunk 2077','Mundo abierto'),
  ('Cyberpunk 2077','Ciencia ficción'),('Baldur''s Gate 3','Fantasía'),('Baldur''s Gate 3','Cooperativo'),
  ('Hogwarts Legacy','Magia'),('Hogwarts Legacy','Mundo abierto'),('Resident Evil 4','Supervivencia'),
  ('The Witcher 3: Wild Hunt','Mundo abierto'),('The Witcher 3: Wild Hunt','Fantasía'),
  ('Grand Theft Auto V Enhanced','Mundo abierto'),('Grand Theft Auto V Enhanced','Online'),
  ('Stardew Valley','Gestión'),('Stardew Valley','Pixel Art'),('Hollow Knight','Exploración'),
  ('Hades','Roguelike'),('Dead Cells','Roguelike'),('Dead Cells','Pixel Art'),
  ('Terraria','Construcción'),('Terraria','Exploración'),('Phasmophobia','Cooperativo'),
  ('Sid Meier''s Civilization VI','Gestión'),('Counter-Strike 2','Competitivo'),
  ('Counter-Strike 2','Free to Play'),('Dota 2','Competitivo'),('Dota 2','Free to Play'),
  ('No Man''s Sky','Ciencia ficción'),('No Man''s Sky','Exploración'),('Dead by Daylight','Online'),
  ('Apex Legends','Battle Royale'),('Apex Legends','Free to Play')
) AS metadatos(juego,etiqueta)
JOIN Videojuego v ON v.nombre=metadatos.juego
JOIN Etiqueta e ON e.nombre_etq=metadatos.etiqueta
ON CONFLICT DO NOTHING;
COMMIT;
