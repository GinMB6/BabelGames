import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Inicio from "./pages/Inicio";
import DetalleVideojuego from "./pages/DetalleVideojuego";
import Autenticacion, {
  type UsuarioSesion
} from "./pages/Autenticacion";
import Carrito from "./pages/Carrito";
import Biblioteca from "./pages/Biblioteca";
import Perfil from "./pages/Perfil";
import Reclamos from "./pages/Reclamos";
import AdminDashboard from "./pages/AdminDashboard";
import SupportDashboard from "./pages/SupportDashboard";

import type { Videojuego } from "./components/VideojuegoCard";

import { API_URL } from "./api";
const CLAVE_SESION = "babelgames_token";

type Pantalla =
  | "inicio"
  | "detalle"
  | "login"
  | "registro"
  | "carrito"
  | "biblioteca"
  | "perfil"
  | "reclamos";

function App() {
  const [videojuegos, setVideojuegos] =
    useState<Videojuego[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [pantalla, setPantalla] =
    useState<Pantalla>("inicio");

  const [idSeleccionado, setIdSeleccionado] =
    useState<number | null>(null);

  const [desdeBiblioteca, setDesdeBiblioteca] =
    useState(false);

  const [usuario, setUsuario] =
    useState<UsuarioSesion | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [verificandoSesion, setVerificandoSesion] =
    useState(true);

  useEffect(() => {
    const controlador = new AbortController();

    async function recuperarSesion() {
      const tokenGuardado =
        sessionStorage.getItem(CLAVE_SESION);

      if (!tokenGuardado) {
        setVerificandoSesion(false);
        return;
      }

      try {
        const respuesta = await fetch(
          `${API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${tokenGuardado}`
            },
            signal: controlador.signal
          }
        );

        if (
          respuesta.status === 401 ||
          respuesta.status === 403
        ) {
          sessionStorage.removeItem(CLAVE_SESION);
          setUsuario(null);
          setToken(null);
          return;
        }

        if (!respuesta.ok) {
          throw new Error(
            "No se pudo verificar la sesión"
          );
        }

        const datos = await respuesta.json();

        if (!controlador.signal.aborted) {
          setUsuario(datos.usuario);
          setToken(tokenGuardado);
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error(
            "Error al recuperar sesión:",
            err
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setVerificandoSesion(false);
        }
      }
    }

    recuperarSesion();

    return () => controlador.abort();
  }, []);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarVideojuegos() {
      try {
        const respuesta = await fetch(
          `${API_URL}/videojuegos`,
          { signal: controlador.signal }
        );

        if (!respuesta.ok) {
          throw new Error(
            "Error al consultar la API"
          );
        }

        const datos = await respuesta.json();

        if (!controlador.signal.aborted) {
          setVideojuegos(datos.videojuegos);
        }
      } catch {
        if (!controlador.signal.aborted) {
          setError(
            "No se pudieron cargar los videojuegos."
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarVideojuegos();

    return () => controlador.abort();
  }, []);

  function navegar(destino: Pantalla) {
    setPantalla(destino);
    setMensaje("");
    window.scrollTo(0, 0);
  }

  function verDetalle(
    id: number,
    origenBiblioteca = false
  ) {
    setIdSeleccionado(id);
    setDesdeBiblioteca(origenBiblioteca);
    navegar("detalle");
  }

  function autenticar(
    nuevoUsuario: UsuarioSesion,
    nuevoToken: string
  ) {
    sessionStorage.setItem(
      CLAVE_SESION,
      nuevoToken
    );

    setUsuario(nuevoUsuario);
    setToken(nuevoToken);
    navegar("inicio");
  }

  function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    setUsuario(null);
    setToken(null);
    navegar("inicio");
  }

  function abrirCarrito() {
    if (!usuario || !token) {
      navegar("login");
      return;
    }

    if (usuario.rol !== "Cliente") {
      setMensaje(
        "El carrito es exclusivo para clientes."
      );
      return;
    }

    navegar("carrito");
  }

  function abrirBiblioteca() {
    if (!usuario || !token) {
      navegar("login");
      return;
    }

    if (usuario.rol !== "Cliente") {
      setMensaje(
        "La biblioteca es exclusiva para clientes."
      );
      return;
    }

    navegar("biblioteca");
  }

  function abrirPerfil() {
    if (!usuario || !token) {
      navegar("login");
      return;
    }

    if (usuario.rol !== "Cliente") {
      setMensaje(
        "El perfil es exclusivo para clientes."
      );
      return;
    }

    navegar("perfil");
  }

  function abrirReclamos() {
    if (!token || usuario?.rol !== "Cliente") {
      navegar("login");
      return;
    }

    navegar("reclamos");
  }

  async function agregarCarrito(id: number) {
    if (!token || !usuario) {
      navegar("login");
      return;
    }

    if (usuario.rol !== "Cliente") {
      setMensaje(
        "Solo los clientes pueden agregar videojuegos."
      );
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/carrito`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            id_videojuego: id
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error ||
          datos.mensaje ||
          "Error"
        );
      }

      setMensaje(datos.mensaje);
    } catch (err) {
      setMensaje(
        err instanceof Error
          ? err.message
          : "Error al agregar"
      );
    }
  }

  async function adquirirGratis(
    id: number
  ): Promise<boolean> {
    if (!token || !usuario) {
      navegar("login");
      return false;
    }

    if (usuario.rol !== "Cliente") {
      setMensaje(
        "Solo los clientes pueden adquirir videojuegos."
      );
      return false;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/adquisiciones/gratis`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            id_videojuego: id
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error ||
          datos.mensaje ||
          "No se pudo adquirir el videojuego"
        );
      }

      setMensaje(datos.mensaje);
      return true;
    } catch (err) {
      setMensaje(
        err instanceof Error
          ? err.message
          : "Error al adquirir el videojuego"
      );
      return false;
    }
  }

  if (!verificandoSesion && usuario?.rol === "Administrador" && token) {
    return <AdminDashboard token={token} salir={cerrarSesion} />;
  }

  // Los trabajadores de Soporte tienen
  // una interfaz independiente del Cliente.
  if (
    !verificandoSesion &&
    usuario?.rol === "Soporte" &&
    token
  ) {
    return (
      <SupportDashboard
        token={token}
        salir={cerrarSesion}
      />
    );
  }

  return (
    <div className="app">
      {!verificandoSesion && (
        <Navbar
          busqueda={busqueda}
          setBusqueda={setBusqueda}
          irInicio={() => navegar("inicio")}
          abrirLogin={() => navegar("login")}
          abrirRegistro={() => navegar("registro")}
          abrirCarrito={abrirCarrito}
          abrirBiblioteca={abrirBiblioteca}
          abrirPerfil={abrirPerfil}
          abrirReclamos={abrirReclamos}
          usuario={usuario}
          cerrarSesion={cerrarSesion}
        />
      )}

      {mensaje && (
        <div
          className="carrito-mensaje"
          role="status"
        >
          <span>{mensaje}</span>

          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje"
          >
            ✕
          </button>
        </div>
      )}

      {pantalla === "inicio" && (
        <Inicio
          token={usuario?.rol === "Cliente" ? token ?? undefined : undefined}
          videojuegos={videojuegos}
          busqueda={busqueda}
          cargando={cargando}
          error={error}
          verDetalle={(id) =>
            verDetalle(id, false)
          }
        />
      )}

      {pantalla === "detalle" &&
        idSeleccionado !== null && (
          <DetalleVideojuego
            key={`${idSeleccionado}-${desdeBiblioteca}`}
            idVideojuego={idSeleccionado}
            volver={() =>
              navegar(
                desdeBiblioteca
                  ? "biblioteca"
                  : "inicio"
              )
            }
            agregarCarrito={agregarCarrito}
            adquirirGratis={adquirirGratis}
            token={token}
            desdeBiblioteca={desdeBiblioteca}
          />
        )}

      {(pantalla === "login" ||
        pantalla === "registro") && (
          <Autenticacion
            key={pantalla}
            modoInicial={pantalla}
            volver={() => navegar("inicio")}
            alAutenticar={autenticar}
          />
        )}

      {pantalla === "carrito" && token && (
        <Carrito
          token={token}
          volver={() => navegar("inicio")}
          abrirBiblioteca={abrirBiblioteca}
        />
      )}

      {pantalla === "biblioteca" && token && (
        <Biblioteca
          token={token}
          volver={() => navegar("inicio")}
          verDetalle={(id) =>
            verDetalle(id, true)
          }
        />
      )}

      {pantalla === "perfil" &&
        usuario &&
        token && (
          <Perfil
            usuario={usuario}
            token={token}
            volver={() => navegar("inicio")}
            abrirBiblioteca={abrirBiblioteca}
          />
        )}

      {pantalla === "reclamos" &&
        token &&
        usuario?.rol === "Cliente" && (
          <Reclamos
            token={token}
            volver={() => navegar("inicio")}
          />
        )}

      <Footer />
    </div>
  );
}

export default App;