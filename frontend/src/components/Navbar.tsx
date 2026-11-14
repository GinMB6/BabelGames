import logoBabel from "../assets/logos/LogoBabel.png";
import type { UsuarioSesion } from "../pages/Autenticacion";

interface NavbarProps {
  busqueda: string;
  setBusqueda: (valor: string) => void;
  irInicio: () => void;
  abrirLogin: () => void;
  abrirRegistro: () => void;
  abrirCarrito: () => void;
  abrirBiblioteca: () => void;
  abrirPerfil: () => void;
  abrirReclamos: () => void;
  usuario: UsuarioSesion | null;
  cerrarSesion: () => void;
}

function Navbar({
  busqueda,
  setBusqueda,
  irInicio,
  abrirLogin,
  abrirRegistro,
  abrirCarrito,
  abrirBiblioteca,
  abrirPerfil,
  abrirReclamos,
  usuario,
  cerrarSesion
}: NavbarProps) {
  return (
    <header className="navbar">
      <a
        href="#inicio"
        className="navbar-logo"
        onClick={(e) => {
          e.preventDefault();
          irInicio();
        }}
      >
        <img src={logoBabel} alt="BabelGames" />
      </a>

      <nav className="navbar-links">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            irInicio();
          }}
        >
          Inicio
        </a>

        <a
          href="#tienda"
          onClick={(e) => {
            e.preventDefault();
            irInicio();

            requestAnimationFrame(() => {
              document
                .getElementById("tienda")
                ?.scrollIntoView({
                  behavior: "smooth"
                });
            });
          }}
        >
          Tienda
        </a>

        {usuario?.rol === "Cliente" && (
          <>
            <button
              type="button"
              className="navbar-biblioteca"
              onClick={abrirBiblioteca}
            >
              Mi biblioteca
            </button>

            <button
              type="button"
              className="navbar-biblioteca"
              onClick={abrirReclamos}
            >
              Mis reclamos
            </button>
          </>
        )}
      </nav>

      <input
        className="buscador"
        type="search"
        placeholder="Buscar videojuegos..."
        value={busqueda}
        onChange={(e) => {
          setBusqueda(e.target.value);
          irInicio();
        }}
      />

      <div className="navbar-actions">
        <button
          className="btn-carrito"
          type="button"
          onClick={abrirCarrito}
          aria-label="Abrir carrito"
        >
          🛒
        </button>

        {usuario ? (
          <>
            {usuario.rol === "Cliente" ? (
              <button
                type="button"
                className="navbar-perfil"
                onClick={abrirPerfil}
                title="Abrir mi perfil"
              >
                Hola, {usuario.nombre_usuario}
              </button>
            ) : (
              <span className="navbar-usuario">
                Hola, {usuario.nombre_usuario}
              </span>
            )}

            <button
              className="btn-login"
              type="button"
              onClick={cerrarSesion}
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <button
              className="btn-login"
              type="button"
              onClick={abrirLogin}
            >
              Iniciar sesión
            </button>

            <button
              className="btn-register"
              type="button"
              onClick={abrirRegistro}
            >
              Crear cuenta
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;