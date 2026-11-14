-- BabelGames S.A.C. | PostgreSQL (Supabase)
-- Ejecutar SOLO en una base de datos nueva y vacía.
-- No ejecutar nuevamente sobre la base de datos actual.

CREATE TABLE Rol (id_rol integer generated always as identity(start with 100) primary key,
   nombre_rol varchar(20));
   

CREATE TABLE Usuario (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 601) PRIMARY KEY,
    id_rol INTEGER NOT NULL REFERENCES rol(id_rol),
    nombre_usuario TEXT UNIQUE NOT NULL,
    correo TEXT UNIQUE NOT NULL,
    telefono VARCHAR(20),
    contrasena TEXT NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    pais TEXT,
    foto_perfil TEXT,
    descripcion_perfil TEXT,
    fecha_registro DATE DEFAULT CURRENT_DATE,
    estado_cuenta BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE Videojuego (
    id_videojuego INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 444) PRIMARY KEY,
    nombre TEXT UNIQUE NOT NULL,
    descripcion_corta VARCHAR(200) NOT NULL,
    descripcion_larga TEXT NOT NULL,
    desarrollador TEXT NOT NULL,
    fecha_lanzamiento DATE NOT NULL,
    precio NUMERIC(10,2) NOT NULL,
    es_gratuito BOOLEAN NOT NULL DEFAULT FALSE,
    so_minimo TEXT NOT NULL,
    procesador_minimo TEXT NOT NULL,
    ram_minima TEXT NOT NULL,
    almacenamiento_minimo TEXT NOT NULL,
    red_minima TEXT NOT NULL,
    so_recomendado TEXT NOT NULL,
    procesador_recomendado TEXT NOT NULL,
    ram_recomendada TEXT NOT NULL,
    almacenamiento_recomendado TEXT NOT NULL,
    red_recomendada TEXT NOT NULL,

    CONSTRAINT chk_precio_gratuito
    CHECK(
     (es_gratuito = true and precio = 0)
      OR 
     (es_gratuito = false and precio > 0)
    )
);

CREATE TABLE Categoria (
    id_categoria iNTEGER GENERATED ALWAYS AS IDENTITY (START WITH 74) PRIMARY KEY, nombre_ctg text not null unique);
CREATE TABLE Videojuego_Categoria(
   id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), id_categoria INTEGER NOT NULL REFERENCES Categoria(id_categoria),
   PRIMARY KEY(id_videojuego, id_categoria));
CREATE TABLE Etiqueta(
   id_etiqueta INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 74) PRIMARY KEY, nombre_etq text not null unique);
CREATE TABLE Videojuego_Etiqueta(
   id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), id_etiqueta INTEGER NOT NULL REFERENCES Etiqueta(id_etiqueta), 
   PRIMARY KEY (id_videojuego, id_etiqueta));

CREATE TABLE Recurso_Multimedia (
   id_recurso INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 99) PRIMARY KEY, id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), tipo_recurso text not null, ruta_archivo text not null, orden integer not null );

CREATE TABLE Valoracion ( 
   id_valoracion INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1) PRIMARY KEY, 
   id_usuario INTEGER NOT NULL REFERENCES Usuario(id_usuario), 
   id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), 
   puntuacion INTEGER NOT NULL, 
   comentario text, 
   fecha_valoracion DATE DEFAULT CURRENT_DATE,

   CONSTRAINT uniq_usu_vrlvdj
        UNIQUE (id_usuario, id_videojuego),

   CONSTRAINT chck_point
        CHECK (puntuacion BETWEEN 1 AND 5)
);   

CREATE OR REPLACE FUNCTION calc_promed_valrcn(
   p_id_videojuego INTEGER
   )
   RETURNS NUMERIC (4,2)
   LANGUAGE SQL
   AS $$
	   SELECT ROUND(AVG(puntuacion), 2)
	   FROM Valoracion
	   WHERE id_videojuego = p_id_videojuego;
   $$;

CREATE TABLE Carrito (
    id_carrito INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 255) PRIMARY KEY,
    id_usuario INTEGER NOT NULL UNIQUE REFERENCES Usuario(id_usuario),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo',
  
    CONSTRAINT chk_estado_carrito
        CHECK (estado IN ('Activo', 'Abandonado'))

   );
CREATE TABLE Detalle_Carrito (
      id_detalle_carrito INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 11) PRIMARY KEY, id_carrito INTEGER NOT NULL REFERENCES Carrito(id_carrito), 
      id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), 

      CONSTRAINT uq_carrit_vdj
	   UNIQUE (id_carrito, id_videojuego)
   );

CREATE OR REPLACE FUNCTION actualizar_actividad_carrito()
   RETURNS TRIGGER
   LANGUAGE plpgsql
AS $$
   DECLARE 
	   v_id_carrito INTEGER;
   BEGIN
	   IF TG_OP = 'INSERT' THEN
	      v_id_carrito := NEW.id_carrito;
	   ELSE
	      v_id_carrito := OLD.id_carrito;
	   END IF;
	
	UPDATE Carrito
	   SET fecha_actualizacion = CURRENT_TIMESTAMP,
	     estado='Activo'
   	WHERE id_carrito = v_id_carrito;
	
	RETURN NULL;
END;
$$;

CREATE TRIGGER trg_actualizar_act_car
AFTER INSERT OR DELETE
ON Detalle_Carrito
FOR EACH ROW
EXECUTE FUNCTION actualizar_actividad_carrito();

CREATE TABLE Compra(
   id_compra INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 123) PRIMARY KEY, 
   id_usuario INTEGER NOT NULL REFERENCES Usuario (id_usuario), 
   fecha_compra TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
   total NUMERIC(10,2) NOT NULL DEFAULT 0, 
   estado VARCHAR(15) NOT NULL DEFAULT 'Pendiente' );
CREATE TABLE Detalle_Compra(
   id_detalle_compra INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 256) PRIMARY KEY, 
   id_compra INTEGER NOT NULL REFERENCES Compra(id_compra), 
   id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego), 
   precio_unitario NUMERIC(10,2) NOT NULL CHECK(precio_unitario>=0),
   CONSTRAINT uq_compra_videojuego
   UNIQUE (id_compra, id_videojuego));
CREATE TABLE Pago(
   id_pago INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1) PRIMARY KEY, 
   id_compra INTEGER NOT NULL REFERENCES Compra(id_compra), 
   fecha_pago TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
   monto NUMERIC(10,2) NOT NULL CHECK(monto>=0), 
   metodo_pago text NOT NULL, 
   estado VARCHAR (15) NOT NULL DEFAULT 'Pendiente' CHECK(estado IN('Aprobado','Rechazado','Pendiente')));

CREATE TABLE Biblioteca (
    id_biblioteca INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1) PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES Usuario(id_usuario),
    id_videojuego INTEGER NOT NULL REFERENCES Videojuego(id_videojuego),
    fecha_adquisicion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado_descarga VARCHAR(15) NOT NULL DEFAULT 'No descargado'
        CHECK (estado_descarga IN ('No descargado', 'Descargado')),

        CONSTRAINT uq_usuario_videojuego
        UNIQUE (id_usuario, id_videojuego)
   );

CREATE TABLE Reclamo (
    id_reclamo INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 78) PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES Usuario(id_usuario),
    id_videojuego INTEGER REFERENCES Videojuego(id_videojuego),
    asunto VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_reclamo TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(15) NOT NULL DEFAULT 'Pendiente'
        CHECK (estado IN ('Pendiente', 'En revisión', 'Solucionado', 'Cerrado')),
    prioridad VARCHAR(10) NOT NULL DEFAULT 'Media'
        CHECK (prioridad IN ('Baja', 'Media', 'Alta'))
   );
CREATE TABLE Evidencia_Reclamo (
    id_evidencia INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 25) PRIMARY KEY,
    id_reclamo INTEGER NOT NULL REFERENCES Reclamo(id_reclamo),
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_archivo TEXT NOT NULL,
    tipo_archivo VARCHAR(50) NOT NULL,
    fecha_carga TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
CREATE TABLE Auditoria (
    id_auditoria INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 66) PRIMARY KEY,
    id_usuario_responsable INTEGER NOT NULL REFERENCES Usuario(id_usuario),
    accion VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_accion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_reclamo INTEGER NOT NULL REFERENCES Reclamo(id_reclamo)
   );

ALTER TABLE Compra
ADD CONSTRAINT chk_estado_compra
CHECK (estado IN ('Pendiente', 'Completada', 'Cancelada'));
