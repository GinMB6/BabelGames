-- BabelGames S.A.C. | PostgreSQL (Supabase)
-- Ejecutar SOLO en una base de datos nueva y vacía.
-- No ejecutar nuevamente sobre la base de datos actual.

INSERT INTO Rol(nombre_rol) values ('Administrador'),('Cliente'),('Soporte');

INSERT INTO Categoria (nombre_ctg) VALUES
('Acción'),
('Aventura'),
('RPG'),
('Terror'),
('Shooter'),
('Estrategia'),
('Simulación'),
('Multijugador'),
('Indie'),
('Supervivencia'),
('Roguelike'),
('Sandbox');

INSERT INTO Etiqueta (nombre_etq) VALUES
('Mundo abierto'),
('Historia'),
('Un jugador'),
('Cooperativo'),
('Competitivo'),
('Fantasía'),
('Ciencia ficción'),
('Supervivencia'),
('Exploración'),
('Construcción'),
('Roguelike'),
('Zombis'),
('Battle Royale'),
('Soulslike'),
('Pixel Art'),
('Gestión'),
('Magia'),
('Sigilo'),
('Online'),
('Free to Play');

INSERT INTO Videojuego (
    nombre,
    descripcion_corta,
    descripcion_larga,
    desarrollador,
    fecha_lanzamiento,
    precio,
    es_gratuito,
    so_minimo,
    procesador_minimo,
    ram_minima,
    almacenamiento_minimo,
    red_minima,
    so_recomendado,
    procesador_recomendado,
    ram_recomendada,
    almacenamiento_recomendado,
    red_recomendada
)
VALUES

-- =========================================================
-- 444 - RED DEAD REDEMPTION 2
-- =========================================================
(
'Red Dead Redemption 2',
'Una épica aventura del Viejo Oeste en un enorme mundo abierto.',
'Estados Unidos, 1899. El final de la era del Salvaje Oeste ha comenzado y las autoridades persiguen a las últimas bandas de forajidos. Tras un robo que sale mal en la ciudad de Blackwater, Arthur Morgan y la banda de Van der Linde se ven obligados a huir mientras intentan sobrevivir en un mundo que cambia rápidamente. A lo largo de la aventura podrás recorrer extensos paisajes, descubrir pueblos y asentamientos, participar en tiroteos, cazar, pescar, montar a caballo y encontrarte con numerosos personajes e historias secundarias. Las decisiones y acciones de Arthur influyen en su relación con otros integrantes de la banda y en la forma en que se desarrolla su viaje. Red Dead Redemption 2 combina exploración, acción y narrativa en una experiencia de mundo abierto detallada, donde incluso las actividades más pequeñas contribuyen a construir la vida del protagonista y su vínculo con el mundo que lo rodea.',
'Rockstar Games',
'2019-11-05',
129.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i5-2500K / AMD FX-6300',
'8 GB',
'150 GB',
'Internet requerido para activación y funciones online',
'Windows 10 64-bit',
'Intel Core i7-4770K / AMD Ryzen 5 1500X',
'12 GB',
'150 GB',
'Conexión de banda ancha recomendada'
),

-- =========================================================
-- 445 - ELDEN RING
-- =========================================================
(
'Elden Ring',
'Explora las Tierras Intermedias en un desafiante RPG de acción.',
'Las Tierras Intermedias han quedado marcadas por la destrucción del Círculo de Elden y por una guerra entre los descendientes de la reina Márika. Como uno de los Sinluz, el jugador regresa a estas tierras con el objetivo de descubrir sus secretos y abrirse camino hacia el poder del Círculo. El mundo puede explorarse con gran libertad, atravesando enormes campos, castillos, ruinas, cuevas y regiones ocultas que esconden enemigos, personajes y recompensas. El sistema de combate permite utilizar numerosas armas, armaduras, hechizos, invocaciones y estilos de juego, haciendo posible desarrollar personajes muy diferentes. Cada zona presenta criaturas y jefes capaces de exigir precisión, paciencia y aprendizaje. Elden Ring combina exploración de mundo abierto, fantasía oscura y el exigente combate característico de FromSoftware en una aventura donde descubrir una nueva ruta, superar un enemigo formidable o encontrar una pieza de equipo puede transformar completamente el viaje.',
'FromSoftware',
'2022-02-25',
169.90,
FALSE,
'Windows 10',
'Intel Core i5-8400 / AMD Ryzen 3 3300X',
'12 GB',
'60 GB',
'Internet para funciones online',
'Windows 10 / Windows 11',
'Intel Core i7-8700K / AMD Ryzen 5 3600X',
'16 GB',
'60 GB',
'Conexión de banda ancha recomendada'
),

-- =========================================================
-- 446 - CYBERPUNK 2077
-- =========================================================
(
'Cyberpunk 2077',
'Un RPG de acción y mundo abierto ambientado en la futurista Night City.',
'Night City es una enorme metrópolis dominada por corporaciones, tecnología, violencia y personas dispuestas a modificar sus cuerpos para conseguir poder. En este mundo controlas a V, un mercenario cuya apariencia, habilidades y estilo de combate pueden personalizarse mientras acepta trabajos cada vez más peligrosos y establece relaciones con distintos personajes de la ciudad. La aventura permite recorrer libremente diferentes distritos, completar misiones principales y secundarias, utilizar armas de fuego, combate cuerpo a cuerpo y habilidades tecnológicas, además de mejorar el cuerpo del protagonista mediante implantes cibernéticos. Las decisiones tomadas durante determinadas conversaciones y misiones pueden afectar relaciones y acontecimientos posteriores. Cyberpunk 2077 combina elementos de RPG, acción en primera persona y exploración de mundo abierto para ofrecer una experiencia centrada tanto en el desarrollo del personaje como en las historias que se esconden entre las calles, corporaciones y organizaciones criminales de Night City.',
'CD PROJEKT RED',
'2020-12-10',
159.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i7-6700 / AMD Ryzen 5 1600',
'12 GB',
'70 GB SSD',
'Internet requerido para determinadas funciones',
'Windows 10 64-bit',
'Intel Core i7-12700 / AMD Ryzen 7 7800X3D',
'16 GB',
'70 GB SSD',
'Conexión a Internet recomendada'
),

-- =========================================================
-- 447 - BALDUR'S GATE 3
-- =========================================================
(
'Baldur''s Gate 3',
'Decide el destino de los Reinos Olvidados en un RPG lleno de elecciones.',
'Una misteriosa infección amenaza con transformar al protagonista en una criatura terrible, pero el extraño poder que acompaña a esa amenaza también abre posibilidades inesperadas. Baldur''s Gate 3 lleva al jugador a recorrer los Reinos Olvidados formando un grupo de aventureros con personalidades, historias y objetivos propios. La exploración permite conversar con numerosos personajes, descubrir rutas alternativas, resolver situaciones mediante diálogo, sigilo, combate o creatividad y tomar decisiones capaces de modificar el desarrollo de misiones enteras. Los enfrentamientos se desarrollan por turnos y permiten aprovechar habilidades, hechizos, objetos y elementos del escenario para construir estrategias diferentes. Las relaciones entre los integrantes del grupo también evolucionan según las acciones realizadas durante la aventura. Inspirado en las reglas de Dungeons & Dragons, el juego ofrece una enorme libertad para construir personajes y resolver problemas, haciendo que dos partidas puedan desarrollarse de maneras considerablemente distintas.',
'Larian Studios',
'2023-08-03',
179.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i5-4690 / AMD FX 8350',
'8 GB',
'150 GB SSD',
'Internet para multijugador',
'Windows 10 64-bit',
'Intel Core i7-8700K / AMD Ryzen 5 3600',
'16 GB',
'150 GB SSD',
'Conexión de banda ancha para multijugador'
),

-- =========================================================
-- 448 - HOGWARTS LEGACY
-- =========================================================
(
'Hogwarts Legacy',
'Vive tu propia aventura mágica en el mundo de Hogwarts.',
'Hogwarts Legacy es una aventura de mundo abierto ambientada en el universo mágico durante el siglo XIX, mucho antes de los acontecimientos conocidos de Harry Potter. El jugador asume el papel de un estudiante que llega a Hogwarts con una capacidad especial relacionada con una antigua forma de magia. Durante su estancia podrá explorar el castillo y sus alrededores, asistir a clases, aprender y mejorar hechizos, preparar pociones, cultivar plantas mágicas y enfrentarse a diferentes criaturas y enemigos. La aventura también permite visitar lugares fuera del colegio, descubrir secretos escondidos y completar historias relacionadas con otros estudiantes y habitantes del mundo mágico. A medida que avanza la historia, el personaje obtiene nuevas habilidades y herramientas que amplían las posibilidades de exploración y combate. La combinación de magia, exploración, personalización y narrativa permite construir una aventura propia mientras se descubren los misterios que rodean a Hogwarts y al extraordinario poder que posee el protagonista.',
'Avalanche Software',
'2023-02-10',
149.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i5-6600 / AMD Ryzen 5 1400',
'16 GB',
'85 GB',
'Internet para determinadas funciones',
'Windows 10 64-bit',
'Intel Core i7-8700 / AMD Ryzen 5 3600',
'16 GB',
'85 GB SSD',
'Conexión a Internet recomendada'
),

-- =========================================================
-- 449 - RESIDENT EVIL 4
-- =========================================================
(
'Resident Evil 4',
'El clásico survival horror regresa completamente reconstruido.',
'Seis años después de sobrevivir al desastre biológico ocurrido en Raccoon City, Leon S. Kennedy trabaja como agente del gobierno de los Estados Unidos y recibe la misión de localizar a la hija desaparecida del presidente. Su investigación lo conduce hasta una remota comunidad europea cuyos habitantes esconden una amenaza mucho más peligrosa de lo esperado. Resident Evil 4 combina acción, exploración y elementos de terror mientras Leon atraviesa aldeas, instalaciones abandonadas y otros escenarios repletos de enemigos. El jugador debe administrar munición y recursos, mejorar armas, resolver acertijos y reaccionar ante situaciones que pueden cambiar rápidamente. El sistema de combate permite disparar a zonas específicas de los enemigos y combinar ataques con movimientos defensivos y cuerpo a cuerpo. Esta nueva versión conserva la esencia de la aventura original mientras reconstruye sus escenarios, mecánicas y presentación para ofrecer una experiencia moderna de supervivencia y acción.',
'CAPCOM',
'2023-03-24',
139.90,
FALSE,
'Windows 10 64-bit',
'AMD Ryzen 3 1200 / Intel Core i5-7500',
'8 GB',
'60 GB',
'Conexión de banda ancha',
'Windows 10 / Windows 11 64-bit',
'AMD Ryzen 5 3600 / Intel Core i7-8700',
'16 GB',
'60 GB',
'Conexión de banda ancha'
),

-- =========================================================
-- 450 - THE WITCHER 3
-- =========================================================
(
'The Witcher 3: Wild Hunt',
'Conviértete en Geralt de Rivia y recorre un enorme mundo de fantasía.',
'Geralt de Rivia es un brujo profesional entrenado desde pequeño para enfrentarse a criaturas que amenazan a los habitantes de un continente devastado por la guerra. Su búsqueda de Ciri, una joven ligada a su destino y perseguida por la misteriosa Cacería Salvaje, lo lleva a recorrer ciudades, aldeas, bosques, pantanos e islas repletas de historias propias. El jugador puede aceptar contratos para cazar monstruos, investigar acontecimientos extraños, fabricar equipo, utilizar señales mágicas y preparar pociones antes de enfrentamientos difíciles. Muchas misiones presentan decisiones cuyos resultados no siempre son evidentes y que pueden cambiar el destino de personajes o comunidades completas. The Witcher 3 combina combate, exploración y elementos de RPG dentro de un extenso mundo abierto donde las historias secundarias reciben tanta atención como la aventura principal, creando un viaje en el que las elecciones de Geralt pueden tener consecuencias mucho después de haberlas tomado.',
'CD PROJEKT RED',
'2015-05-18',
99.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i5-2500K / AMD Phenom II X4 940',
'6 GB',
'50 GB',
'Internet no requerido para la campaña',
'Windows 10 / Windows 11 64-bit',
'Intel Core i5-7400 / AMD Ryzen 5 1600',
'8 GB',
'50 GB',
'Internet recomendado para servicios adicionales'
),

-- =========================================================
-- 451 - GRAND THEFT AUTO V ENHANCED
-- =========================================================
(
'Grand Theft Auto V Enhanced',
'Explora Los Santos y vive tres historias criminales conectadas.',
'Los Santos es una extensa ciudad donde el lujo, el crimen y la ambición conviven a cada momento. Grand Theft Auto V sigue las historias de Michael, Franklin y Trevor, tres protagonistas con personalidades y circunstancias muy diferentes cuyos caminos terminan conectándose alrededor de una serie de peligrosos golpes. El jugador puede cambiar entre ellos durante gran parte de la aventura y utilizar las habilidades particulares de cada personaje para afrontar distintas situaciones. Más allá de las misiones principales, el enorme mapa permite conducir numerosos vehículos, participar en actividades, adquirir propiedades, explorar zonas urbanas y rurales y descubrir encuentros secundarios. Los grandes golpes combinan planificación, conducción, tiroteos y decisiones sobre cómo ejecutar determinadas operaciones. La edición Enhanced para PC incorpora mejoras técnicas y visuales junto con acceso a GTA Online, ampliando la experiencia mediante actividades y contenido multijugador.',
'Rockstar Games',
'2025-03-04',
79.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i7-4770 / AMD FX-9590',
'8 GB',
'105 GB SSD',
'Internet requerido para activación y juego online',
'Windows 11 64-bit',
'Intel Core i5-9600K / AMD Ryzen 5 3600',
'16 GB',
'105 GB SSD',
'Conexión de banda ancha recomendada'
),

-- =========================================================
-- 452 - STARDEW VALLEY
-- =========================================================
(
'Stardew Valley',
'Construye una nueva vida administrando tu propia granja.',
'Cansado de la rutina de la ciudad, el protagonista recibe la antigua granja de su abuelo en Stardew Valley y decide comenzar una nueva vida en el campo. Al principio solo dispone de herramientas básicas y un terreno descuidado, pero poco a poco puede transformarlo en una granja llena de cultivos, animales, construcciones y sistemas de producción. El juego permite pescar, cocinar, fabricar objetos, explorar minas, combatir criaturas y recolectar numerosos recursos. El pueblo también está habitado por personajes con rutinas, personalidades e historias propias, con quienes es posible desarrollar amistades e incluso formar una familia. Cada estación modifica los cultivos disponibles y las actividades del entorno, haciendo necesario organizar el tiempo y los recursos. Stardew Valley combina simulación, exploración y progresión con una experiencia abierta que permite avanzar al ritmo del jugador y decidir qué tipo de granja y vida desea construir.',
'ConcernedApe',
'2016-02-26',
39.90,
FALSE,
'Windows Vista o superior',
'Procesador de 2 GHz',
'2 GB',
'500 MB',
'Internet únicamente para funciones multijugador',
'Windows 10 o superior',
'Procesador de 2 GHz o superior',
'4 GB',
'500 MB',
'Internet para multijugador'
),

-- =========================================================
-- 453 - HOLLOW KNIGHT
-- =========================================================
(
'Hollow Knight',
'Explora un hermoso reino subterráneo repleto de misterios y peligros.',
'Bajo la tranquila localidad de Dirtmouth se encuentran las ruinas de Hallownest, un antiguo reino subterráneo cuya grandeza desapareció tras una misteriosa infección. El jugador controla a un pequeño caballero que desciende hacia este mundo olvidado y comienza a descubrir los restos de su historia. La exploración conecta cavernas, ciudades, bosques, minas y otras regiones mediante un enorme mapa que se amplía a medida que se obtienen nuevas habilidades. El combate exige aprender los movimientos de diferentes enemigos y utilizar correctamente el aguijón, los hechizos y distintos amuletos capaces de modificar las capacidades del personaje. Hallownest también esconde numerosos jefes, personajes, secretos y rutas opcionales que recompensan la curiosidad. Hollow Knight combina plataformas, combate y exploración dentro de una atmósfera melancólica dibujada a mano, permitiendo que el jugador descubra gradualmente qué ocurrió con el reino y cuál es su relación con él.',
'Team Cherry',
'2017-02-24',
39.90,
FALSE,
'Windows 7',
'Intel Core 2 Duo E5200',
'4 GB',
'9 GB',
'Internet no requerido',
'Windows 10',
'Intel Core i5',
'8 GB',
'9 GB',
'Internet no requerido'
),

-- =========================================================
-- 454 - HADES
-- =========================================================
(
'Hades',
'Escapa del inframundo en un frenético roguelike de acción.',
'Zagreus, príncipe del Inframundo e hijo de Hades, está decidido a escapar del dominio de su padre y alcanzar la superficie. Cada intento lo obliga a atravesar regiones llenas de criaturas mitológicas y enfrentarse a poderosos guardianes antes de poder continuar su viaje. Aunque una derrota devuelve al protagonista al inicio, el progreso no desaparece completamente: nuevas conversaciones, mejoras permanentes, armas y elementos narrativos aparecen después de cada intento. Los dioses del Olimpo ofrecen bendiciones que modifican ataques y habilidades, permitiendo crear combinaciones diferentes en cada recorrido. Las distintas armas también cambian considerablemente la forma de combatir y pueden desarrollar variantes propias. Hades integra la estructura repetitiva del género roguelike con una historia que continúa avanzando incluso después de perder, haciendo que cada regreso al Inframundo aporte información, relaciones y nuevas posibilidades para el siguiente intento de Zagreus.',
'Supergiant Games',
'2020-09-17',
49.90,
FALSE,
'Windows 7 SP1',
'Dual Core 2.4 GHz',
'4 GB',
'15 GB',
'Internet no requerido',
'Windows 10',
'Dual Core 3.0 GHz o superior',
'8 GB',
'20 GB',
'Internet no requerido'
),

-- =========================================================
-- 455 - DEAD CELLS
-- =========================================================
(
'Dead Cells',
'Combate, muere, aprende y vuelve a intentarlo en un roguelite frenético.',
'Una isla cambiante, llena de criaturas hostiles y estructuras abandonadas, se convierte en el escenario de una aventura donde morir forma parte del progreso. En Dead Cells el jugador controla una misteriosa criatura capaz de ocupar distintos cuerpos mientras intenta descubrir qué ocurrió en el reino. Cada partida genera una nueva combinación de zonas, enemigos, armas y recompensas, por lo que resulta necesario adaptarse constantemente a los recursos encontrados. El combate es rápido y exige dominar esquivas, bloqueos y ataques mientras se experimenta con espadas, arcos, trampas y numerosas habilidades. Algunas mejoras permanecen disponibles entre intentos y permiten ampliar gradualmente las posibilidades de las siguientes partidas. Nuevas rutas se desbloquean al obtener habilidades especiales, incentivando regresar a regiones conocidas para descubrir accesos anteriormente imposibles. Dead Cells combina exploración, acción y progresión roguelite dentro de una estructura diseñada alrededor de aprender de cada derrota.',
'Motion Twin',
'2018-08-07',
49.90,
FALSE,
'Windows 7 o superior',
'Intel Core i5 o equivalente',
'2 GB',
'500 MB',
'Internet no requerido',
'Windows 10',
'Intel Core i5 o superior',
'4 GB',
'500 MB',
'Internet no requerido'
),

-- =========================================================
-- 456 - TERRARIA
-- =========================================================
(
'Terraria',
'Excava, construye, explora y combate en un sandbox lleno de posibilidades.',
'Terraria coloca al jugador en un mundo generado proceduralmente donde prácticamente todo comienza con unas pocas herramientas y la libertad para decidir qué hacer después. Es posible excavar profundamente en busca de minerales, construir casas y enormes estructuras, explorar diferentes biomas, fabricar armas y armaduras o enfrentarse a criaturas que aparecen durante el día y la noche. A medida que se descubren nuevos materiales, las posibilidades de fabricación aumentan y permiten acceder a equipo más poderoso. El mundo también contiene jefes, eventos especiales, personajes que pueden instalarse en las construcciones del jugador y zonas ocultas que modifican considerablemente la progresión. Derrotar determinados enemigos puede transformar el propio mundo y desbloquear nuevos desafíos. Terraria combina construcción, supervivencia, exploración y combate dentro de una experiencia abierta que puede disfrutarse individualmente o junto a otros jugadores, ofreciendo una enorme cantidad de objetos y formas diferentes de desarrollar cada partida.',
'Re-Logic',
'2011-05-16',
29.90,
FALSE,
'Windows XP / Vista / 7 / 8 / 10',
'Procesador de 2.0 GHz',
'2.5 GB',
'200 MB',
'Internet para multijugador',
'Windows 10',
'Dual Core 3.0 GHz',
'4 GB',
'200 MB',
'Conexión de banda ancha para multijugador'
),

-- =========================================================
-- 457 - PHASMOPHOBIA
-- =========================================================
(
'Phasmophobia',
'Investiga lugares embrujados junto a tu equipo y descubre qué los habita.',
'En Phasmophobia, un grupo de investigadores paranormales recibe encargos para entrar en lugares donde se sospecha la presencia de entidades sobrenaturales. El objetivo no consiste simplemente en sobrevivir, sino en reunir suficientes evidencias para determinar qué tipo de fantasma habita el lugar. Para conseguirlo, los jugadores utilizan diferentes herramientas de investigación, observan cambios en el entorno y coordinan sus acciones mientras la actividad paranormal aumenta progresivamente. Cada entidad presenta comportamientos y evidencias particulares, por lo que identificar correctamente las señales es fundamental. Permanecer demasiado tiempo dentro del lugar puede incrementar el peligro y provocar situaciones en las que el equipo debe esconderse o escapar. La comunicación y distribución de tareas adquieren especial importancia durante las partidas cooperativas. Phasmophobia transforma la investigación paranormal en una experiencia de terror donde la incertidumbre, el sonido y las reacciones impredecibles de las entidades generan tensión incluso antes de que aparezca una amenaza visible.',
'Kinetic Games',
'2020-09-18',
59.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i5-4590 / AMD Ryzen 5 2600',
'8 GB',
'21 GB',
'Conexión de banda ancha',
'Windows 10 64-bit',
'Intel Core i5-10600 / AMD Ryzen 5 3600',
'8 GB',
'21 GB',
'Conexión de banda ancha'
),

-- =========================================================
-- 458 - CIVILIZATION VI
-- =========================================================
(
'Sid Meier''s Civilization VI',
'Construye un imperio capaz de resistir el paso del tiempo.',
'Civilization VI permite dirigir una civilización desde sus primeros asentamientos hasta convertirse en una potencia capaz de competir por el futuro del mundo. Cada partida comienza con recursos limitados y un territorio desconocido que debe explorarse antes de decidir dónde construir nuevas ciudades. Con el paso de los turnos es posible desarrollar tecnologías, impulsar la cultura, establecer rutas comerciales, formar ejércitos y relacionarse diplomáticamente con otras civilizaciones. Las ciudades se expanden físicamente por el mapa mediante distritos especializados, haciendo que la ubicación de cada construcción tenga importancia estratégica. No existe una única forma de alcanzar la victoria: una civilización puede imponerse mediante ciencia, cultura, religión, diplomacia o poder militar. Las decisiones tomadas durante las primeras eras pueden influir muchas horas después, convirtiendo cada partida en una extensa historia estratégica donde gestionar territorio, recursos y relaciones internacionales resulta tan importante como ganar una guerra.',
'Firaxis Games',
'2016-10-21',
89.90,
FALSE,
'Windows 7 / 8.1 / 10 64-bit',
'Intel Core i3 2.5 GHz / AMD Phenom II 2.6 GHz',
'4 GB',
'17 GB',
'Internet requerido para activación y multijugador',
'Windows 10 64-bit',
'Intel Core i5 4th Gen 2.5 GHz / AMD FX8350 4.0 GHz',
'8 GB',
'23 GB',
'Conexión de banda ancha recomendada'
),

-- =========================================================
-- 459 - COUNTER-STRIKE 2
-- =========================================================
(
'Counter-Strike 2',
'El competitivo shooter táctico de Valve evoluciona con Source 2.',
'Counter-Strike 2 enfrenta a dos equipos en partidas donde la precisión individual y la coordinación colectiva son fundamentales. Terroristas y antiterroristas reciben objetivos diferentes según el escenario, incluyendo colocar o desactivar explosivos y controlar determinadas zonas del mapa. Cada ronda dispone de una economía propia: ganar, perder, eliminar enemigos y completar objetivos proporciona dinero que puede utilizarse para comprar armas, protección y equipo en las rondas siguientes. Esto obliga a decidir cuándo invertir recursos y cuándo conservarlos para futuros enfrentamientos. Las armas presentan comportamientos diferentes y dominar su retroceso requiere práctica, mientras que conocer rutas, posiciones y utilidades de cada mapa aporta una ventaja estratégica considerable. Counter-Strike 2 actualiza la fórmula competitiva de la saga utilizando el motor Source 2 e introduce mejoras técnicas en mapas, iluminación, efectos y comportamiento de elementos como el humo, manteniendo el enfoque táctico que caracteriza a Counter-Strike.',
'Valve',
'2023-09-27',
0.00,
TRUE,
'Windows 10',
'Intel Core i5-750 o superior, 4 hilos de CPU',
'8 GB',
'85 GB',
'Conexión de banda ancha',
'Windows 10 / Windows 11',
'Intel Core i5 moderno o equivalente',
'16 GB',
'85 GB',
'Conexión de banda ancha estable'
),

-- =========================================================
-- 460 - DOTA 2
-- =========================================================
(
'Dota 2',
'Dos equipos compiten por destruir el Ancestro enemigo en un MOBA estratégico.',
'Dota 2 enfrenta a dos equipos de cinco jugadores en un campo de batalla donde cada participante controla a un héroe con habilidades y características propias. El objetivo final consiste en avanzar por el mapa, superar las defensas enemigas y destruir el Ancestro ubicado en la base rival. Durante cada partida los héroes obtienen experiencia, mejoran sus habilidades y consiguen oro para adquirir objetos capaces de modificar considerablemente su rendimiento. La enorme variedad de héroes permite crear numerosas combinaciones y estrategias, desde personajes especializados en iniciar enfrentamientos hasta otros centrados en apoyar a sus compañeros o causar grandes cantidades de daño. El control del mapa, la administración de recursos y la coordinación del equipo son fundamentales para aprovechar errores del adversario. Aunque las reglas básicas pueden comprenderse rápidamente, la interacción entre héroes, objetos y estrategias proporciona una gran profundidad competitiva y hace que cada partida pueda desarrollarse de forma diferente.',
'Valve',
'2013-07-09',
0.00,
TRUE,
'Windows 10',
'Intel o AMD Dual Core 2.8 GHz',
'4 GB',
'60 GB',
'Conexión de banda ancha',
'Windows 10 / Windows 11',
'Procesador Quad Core moderno',
'8 GB',
'60 GB',
'Conexión de banda ancha estable'
),

-- =========================================================
-- 461 - NO MAN'S SKY
-- =========================================================
(
'No Man''s Sky',
'Explora un universo generado proceduralmente lleno de planetas y descubrimientos.',
'No Man''s Sky ofrece un universo de enormes dimensiones compuesto por sistemas estelares y planetas generados proceduralmente que pueden explorarse libremente. El jugador comienza con recursos limitados y una nave que debe reparar antes de poder abandonar el planeta inicial y comenzar su viaje entre las estrellas. Cada mundo puede presentar paisajes, condiciones ambientales, flora y fauna diferentes, además de materiales necesarios para sobrevivir y mejorar el equipo. A medida que progresa la aventura es posible adquirir nuevas naves, mejorar herramientas, construir bases, administrar asentamientos y comerciar con diferentes sistemas. La exploración espacial también incluye estaciones, cargueros, anomalías y encuentros que amplían gradualmente las posibilidades del viaje. El universo puede recorrerse individualmente o compartirse con otros jugadores. No Man''s Sky combina exploración, supervivencia, construcción y ciencia ficción dentro de una experiencia abierta cuyo principal objetivo es descubrir hasta dónde puede llevarte la curiosidad.',
'Hello Games',
'2016-08-12',
119.90,
FALSE,
'Windows 10 / Windows 11 64-bit',
'Intel Core i3',
'8 GB',
'15 GB',
'Internet para funciones multijugador',
'Windows 10 / Windows 11 64-bit',
'Intel Core i5 / AMD Ryzen 5 o superior',
'16 GB',
'15 GB',
'Conexión de banda ancha recomendada'
),

-- =========================================================
-- 462 - DEAD BY DAYLIGHT
-- =========================================================
(
'Dead by Daylight',
'Un asesino persigue a cuatro supervivientes en un multijugador de terror.',
'Dead by Daylight propone partidas multijugador asimétricas en las que cuatro supervivientes intentan escapar de un escenario mientras un quinto jugador controla a un poderoso asesino. Los supervivientes deben localizar y reparar generadores para activar las salidas, al mismo tiempo que se esconden, ayudan a sus compañeros y tratan de evitar ser capturados. El asesino, por su parte, utiliza habilidades particulares para localizar, perseguir y detener al grupo antes de que consiga escapar. Cada personaje puede equipar ventajas que modifican diferentes aspectos de la partida y permiten desarrollar estilos de juego distintos. Los escenarios incluyen obstáculos, estructuras y elementos cuya distribución obliga a adaptarse durante cada enfrentamiento. La información disponible para ambos bandos es limitada, por lo que escuchar, observar y anticipar las decisiones del rival resulta fundamental. Esta diferencia entre los objetivos de supervivientes y asesino crea partidas de tensión constante donde cada persecución puede alterar el resultado.',
'Behaviour Interactive',
'2016-06-14',
59.90,
FALSE,
'Windows 10 64-bit',
'Intel Core i3-4170 / AMD FX-8120',
'8 GB',
'50 GB',
'Conexión de banda ancha',
'Windows 10 64-bit',
'Intel Core i3-4170 / AMD FX-8300 o superior',
'8 GB',
'50 GB',
'Conexión de banda ancha'
),

-- =========================================================
-- 463 - APEX LEGENDS
-- =========================================================
(
'Apex Legends',
'Compite con héroes únicos en un Battle Royale gratuito por escuadrones.',
'Apex Legends lleva la fórmula Battle Royale a los territorios de la Frontera mediante enfrentamientos donde diferentes escuadrones compiten por permanecer con vida hasta el final. Cada jugador selecciona una Leyenda con habilidades particulares que pueden complementar las capacidades de sus compañeros, haciendo que la composición y coordinación del equipo tengan un papel importante. Durante la partida es necesario explorar el mapa, conseguir armas, munición, protección y otros recursos mientras una zona segura se reduce progresivamente y obliga a los participantes a encontrarse. El sistema de movimiento permite desplazarse rápidamente por los escenarios y utilizar diferentes herramientas para reposicionarse durante los enfrentamientos. Las armas presentan características y accesorios propios que permiten adaptarlas a diferentes situaciones. Además de la puntería, conocer las habilidades de cada Leyenda, comunicar información y decidir cuándo combatir o retirarse son elementos fundamentales para sobrevivir y alcanzar la victoria junto al escuadrón.',
'Respawn Entertainment',
'2019-02-04',
0.00,
TRUE,
'Windows 10 64-bit',
'AMD FX 4350 / Intel Core i3-6300',
'6 GB',
'75 GB',
'Conexión de banda ancha',
'Windows 10 64-bit',
'AMD Ryzen 5 o equivalente',
'8 GB',
'75 GB',
'Conexión de banda ancha'
);

-- RED DEAD REDEMPTION 2
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Aventura')
WHERE v.nombre = 'Red Dead Redemption 2';

-- ELDEN RING
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'RPG')
WHERE v.nombre = 'Elden Ring';

-- CYBERPUNK
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'RPG')
WHERE v.nombre = 'Cyberpunk 2077';

-- BALDUR'S GATE 3
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('RPG', 'Estrategia')
WHERE v.nombre = 'Baldur''s Gate 3';

-- HOGWARTS LEGACY
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Aventura', 'RPG')
WHERE v.nombre = 'Hogwarts Legacy';

-- RESIDENT EVIL 4
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Terror')
WHERE v.nombre = 'Resident Evil 4';

-- THE WITCHER 3
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Aventura', 'RPG')
WHERE v.nombre = 'The Witcher 3: Wild Hunt';

-- GTA V
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Aventura')
WHERE v.nombre = 'Grand Theft Auto V Enhanced';

-- STARDEW VALLEY
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Simulación', 'Indie')
WHERE v.nombre = 'Stardew Valley';

-- HOLLOW KNIGHT
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Aventura', 'Indie')
WHERE v.nombre = 'Hollow Knight';

-- HADES
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Indie', 'Roguelike')
WHERE v.nombre = 'Hades';

-- DEAD CELLS
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Acción', 'Indie', 'Roguelike')
WHERE v.nombre = 'Dead Cells';

-- TERRARIA
INSERT INTO Videojuego_Categoria
SELECT v.id_videojuego, c.id_categoria
FROM Videojuego v
JOIN Categoria c ON c.nombre_ctg IN ('Aventura', 'Indie', 'Sandbox', 'Supervivencia')
WHERE v.nombre = 'Terraria';

INSERT INTO Recurso_Multimedia (
    id_videojuego,
    tipo_recurso,
    ruta_archivo,
    orden
)
VALUES
(
    444,
    'portada',
    'https://llbelookhetrjxfflxwz.supabase.co/storage/v1/object/public/videojuego/444/portada.webp',
    1
),
(
    444,
    'banner',
    'https://llbelookhetrjxfflxwz.supabase.co/storage/v1/object/public/videojuego/444/banner.webp',
    2
);
