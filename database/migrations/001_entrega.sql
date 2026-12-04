BEGIN;
ALTER TABLE Usuario ADD COLUMN IF NOT EXISTS codigo_personal text UNIQUE;
ALTER TABLE Usuario ADD COLUMN IF NOT EXISTS activacion_pendiente boolean NOT NULL DEFAULT false;
CREATE SEQUENCE IF NOT EXISTS soporte_codigo_seq;
CREATE SEQUENCE IF NOT EXISTS admin_codigo_seq;
UPDATE Usuario u SET codigo_personal = CASE r.nombre_rol
    WHEN 'Administrador' THEN 'A' || to_char(nextval('admin_codigo_seq'), 'FM0000')
    WHEN 'Soporte' THEN 'T' || to_char(nextval('soporte_codigo_seq'), 'FM00000')
END FROM Rol r WHERE u.id_rol=r.id_rol AND u.codigo_personal IS NULL
AND r.nombre_rol IN ('Administrador','Soporte');
ALTER TABLE Videojuego ADD COLUMN IF NOT EXISTS visible boolean NOT NULL DEFAULT true;
ALTER TABLE Reclamo ADD COLUMN IF NOT EXISTS respuesta_soporte text;
ALTER TABLE Reclamo ADD COLUMN IF NOT EXISTS fecha_respuesta timestamp;
ALTER TABLE Auditoria ALTER COLUMN id_reclamo DROP NOT NULL;
ALTER TABLE Auditoria ADD COLUMN IF NOT EXISTS estado_anterior text;
ALTER TABLE Auditoria ADD COLUMN IF NOT EXISTS estado_nuevo text;
CREATE TABLE IF NOT EXISTS Codigo_Verificacion (
    id uuid PRIMARY KEY,
    destino text NOT NULL,
    proposito text NOT NULL CHECK (proposito IN ('registro','login','activacion','compra')),
    huella text NOT NULL,
    datos jsonb NOT NULL,
    creado timestamptz NOT NULL DEFAULT now(),
    vence timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
    intentos integer NOT NULL DEFAULT 0,
    usado boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS codigo_destino_idx ON Codigo_Verificacion(destino, creado);
DO $$
DECLARE tabla text;
BEGIN
    FOREACH tabla IN ARRAY ARRAY['rol','usuario','videojuego','categoria','videojuego_categoria',
      'etiqueta','videojuego_etiqueta','recurso_multimedia','valoracion','carrito','detalle_carrito',
      'compra','detalle_compra','pago','biblioteca','reclamo','evidencia_reclamo','auditoria',
      'codigo_verificacion']
    LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tabla);
    END LOOP;
END $$;
COMMIT;
