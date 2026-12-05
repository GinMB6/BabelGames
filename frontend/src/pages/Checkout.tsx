
import { useState } from "react";

interface Props {
  token: string;
  total: number;
  cantidad: number;
  cancelar: () => void;
  compraExitosa: (compra: {
    id_compra: number;
    total: number;
    cantidad: number;
    correo_enviado: boolean;
  }) => void;
}

import { API_URL } from "../api";

function Checkout({
  token,
  total,
  cantidad,
  cancelar,
  compraExitosa
}: Props) {
  const [verificacion, setVerificacion] = useState("");
  const [codigo, setCodigo] = useState("");
  const [numero, setNumero] = useState("");
  const [titular, setTitular] = useState("");
  const [vencimiento, setVencimiento] = useState("");
  const [cvv, setCvv] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");
  const [rechazada, setRechazada] = useState(false);

  function formatearNumero(valor: string) {
    const digitos = valor.replace(/\D/g, "").slice(0, 16);

    return digitos.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatearVencimiento(valor: string) {
    const digitos = valor.replace(/\D/g, "").slice(0, 4);

    if (digitos.length <= 2) return digitos;

    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }

  function validarVencimiento() {
    const partes = vencimiento.split("/");

    if (partes.length !== 2) return false;

    const mes = Number(partes[0]);
    const anio = 2000 + Number(partes[1]);

    if (mes < 1 || mes > 12) return false;

    const ahora = new Date();
    const ultimoDia = new Date(anio, mes, 0, 23, 59, 59);

    return ultimoDia >= ahora;
  }

  async function pagar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (procesando) return;

    setError("");
    setRechazada(false);

    const tarjeta = numero.replace(/\s/g, "");

    const escenarios: Record<string, string> = {
      "4242424242424242": "aprobada",
      "4000000000000002": "rechazada"
    };

    const escenario = escenarios[tarjeta];

    if (!escenario) {
      setError(
        "Usa una de las tarjetas ficticias de prueba indicadas."
      );
      return;
    }

    if (titular.trim().length < 3) {
      setError("Ingresa el nombre del titular de prueba.");
      return;
    }

    if (!validarVencimiento()) {
      setError("Ingresa una fecha de vencimiento válida.");
      return;
    }

    if (!/^\d{3}$/.test(cvv)) {
      setError("El CVV de prueba debe tener 3 dígitos.");
      return;
    }

    setProcesando(true);

    try {
      const respuesta = await fetch(
        `${API_URL}/compras/${verificacion ? "simular" : "codigo"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(verificacion ? { verificacion, codigo } : { escenario })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo procesar el pago"
        );
      }

      if (!verificacion) {
        setVerificacion(datos.verificacion);
        return;
      }

      setVerificacion("");
      setCodigo("");
      if (!datos.aprobada) {
        setRechazada(true);
        setError(
          "La tarjeta de prueba fue rechazada. " +
          "No se adquirieron videojuegos."
        );
        return;
      }

      compraExitosa({
        id_compra: datos.id_compra,
        total: datos.total,
        correo_enviado: datos.correo_enviado,
        cantidad: datos.cantidad
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al procesar el pago"
      );
    } finally {
      setProcesando(false);
    }
  }

  return (
    <section className="checkout">
      <div className="checkout-encabezado">
        <span>🔒 ENTORNO DE PAGO</span>
        <h2>Finalizar compra</h2>
        <p>
          Simulador. No ingresars
          información de tarjetas reales.
        </p>
      </div>

      <div className="checkout-distribucion">
        <form className="checkout-formulario" onSubmit={pagar}>
          <h3>💳 Datos de tarjeta</h3>

          <label htmlFor="tarjeta-numero">
            Número de tarjeta
          </label>

          <input
            id="tarjeta-numero"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="4242 4242 4242 4242"
            value={numero}
                readOnly={Boolean(verificacion)}
            onChange={(e) =>
              setNumero(formatearNumero(e.target.value))
            }
            required
          />

          <label htmlFor="tarjeta-titular">
            Nombre del titular
          </label>

          <input
            id="tarjeta-titular"
            type="text"
            autoComplete="off"
            placeholder="Nombre Apellido"
            maxLength={80}
            value={titular}
                readOnly={Boolean(verificacion)}
            onChange={(e) => setTitular(e.target.value)}
            required
          />

          <div className="checkout-campos">
            <div>
              <label htmlFor="tarjeta-vencimiento">
                Vencimiento
              </label>

              <input
                id="tarjeta-vencimiento"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM/AA"
                maxLength={5}
                value={vencimiento}
                readOnly={Boolean(verificacion)}
                onChange={(e) =>
                  setVencimiento(
                    formatearVencimiento(e.target.value)
                  )
                }
                required
              />
            </div>

            <div>
              <label htmlFor="tarjeta-cvv">
                CVV
              </label>

              <input
                id="tarjeta-cvv"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="123"
                maxLength={3}
                value={cvv}
                readOnly={Boolean(verificacion)}
                onChange={(e) =>
                  setCvv(
                    e.target.value.replace(/\D/g, "")
                  )
                }
                required
              />
            </div>
          </div>

          {verificacion && <div className="checkout-campos">
            <label>Código de compra enviado a tu correo
              <input value={codigo} onChange={(e) => setCodigo(e.target.value)} inputMode="numeric"
                autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
            </label>
            <button
             type="button"
             className="btn-reenviar-codigo"
             disabled={procesando}
             onClick={() => {
              setVerificacion("");
              setCodigo("");
              setError("");
            }}
            >
             Solicitar otro código
          </button>
          </div>}

          <div className="checkout-tarjetas-prueba">
            <strong>Tarjetas para probar</strong>

            <p>
              <span>✓ Aprobada:</span>{" "}
              4242 4242 4242 4242
            </p>

            <p>
              <span>✕ Rechazada:</span>{" "}
              4000 0000 0000 0002
            </p>

            <small>
              Usa cualquier nombre, una fecha futura
              y un CVV ficticio de tres dígitos.
            </small>
          </div>

          {error && (
            <p
              className={
                rechazada
                  ? "checkout-error checkout-rechazado"
                  : "checkout-error"
              }
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-confirmar-compra"
            disabled={procesando}
          >
            {procesando
              ? "Procesando pago..."
              : verificacion ? "Confirmar pago de prueba" : "Enviar código de compra"}
          </button>

          <button
            type="button"
            className="btn-cancelar-compra"
            disabled={procesando}
            onClick={cancelar}
          >
            Volver al carrito
          </button>
        </form>

        <aside className="checkout-resumen">
          <h3>Resumen de tu compra</h3>

          <p>
            Videojuegos: <strong>{cantidad}</strong>
          </p>

          <div className="checkout-total">
            <span>Total</span>
            <strong>S/ {total.toFixed(2)}</strong>
          </div>

          <p>
            No se realizará ningún cobro.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
