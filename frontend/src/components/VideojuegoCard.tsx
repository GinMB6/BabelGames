
import { useState } from "react";

export interface Videojuego {
  id_videojuego: number;
  nombre: string;
  descripcion_corta: string;
  desarrollador: string;
  precio: number;
  es_gratuito: boolean;
  portada: string | null;
}

interface Props {
  videojuego: Videojuego;
  verDetalle: (id: number) => void;
}

function VideojuegoCard({ videojuego, verDetalle }: Props) {
  const [imagenError, setImagenError] = useState(false);

  return (
    <article className="tarjeta">
      <div className="imagen-placeholder">
        {videojuego.portada && !imagenError ? (
          <img
            src={videojuego.portada}
            alt={`Portada de ${videojuego.nombre}`}
            className="portada-videojuego"
            onError={() => setImagenError(true)}
          />
        ) : (
          <div className="sin-imagen">
            <span>🎮</span>
            <p>Insertar imagen</p>
          </div>
        )}
      </div>

      <div className="tarjeta-contenido">
        <p className="desarrollador">
          {videojuego.desarrollador}
        </p>

        <h3>{videojuego.nombre}</h3>

        <p className="descripcion">
          {videojuego.descripcion_corta}
        </p>

        <div className="tarjeta-footer">
          <strong className="precio">
            {videojuego.es_gratuito
              ? "GRATIS"
              : `S/ ${videojuego.precio.toFixed(2)}`}
          </strong>

          <button
            className="btn-ver"
            type="button"
            onClick={() => verDetalle(videojuego.id_videojuego)}
          >
            Ver juego
          </button>
        </div>
      </div>
    </article>
  );
}

export default VideojuegoCard;
