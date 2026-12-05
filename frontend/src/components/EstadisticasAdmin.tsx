
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

import "../styles/admin.css";

type Serie = {
  etiqueta: string;
  valor: number;
}[];

type Resumen = {
  ventas: Serie;
  reclamos: Serie;
  cuentas: Serie;
  total_videojuegos: number;
  total_ventas: number;
};

// Los colores se administran desde el archivo CSS.
const COLORES = [
  "var(--grafico-1)",
  "var(--grafico-2)",
  "var(--grafico-3)",
  "var(--grafico-4)",
  "var(--grafico-5)"
];

const moneda = (valor: number) =>
  valor.toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN"
  });

const sumar = (datos: Serie) =>
  datos.reduce((total, dato) => total + dato.valor, 0);

const tooltipEstilo = {
  backgroundColor: "var(--admin-panel-secundario)",
  border: "1px solid var(--admin-borde)",
  borderRadius: "10px",
  color: "var(--admin-texto)"
};

// Gráfico reutilizable para usuarios y reclamos.
function GraficoCircular({
  titulo,
  datos
}: {
  titulo: string;
  datos: Serie;
}) {
  return (
    <section className="admin-grafico">
      <h2>{titulo}</h2>

      {sumar(datos) === 0 ? (
        <div className="admin-sin-datos">
          Sin registros disponibles
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={datos}
              dataKey="valor"
              nameKey="etiqueta"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              stroke="none"
            >
              {datos.map((dato, indice) => (
                <Cell
                  key={dato.etiqueta}
                  fill={COLORES[indice % COLORES.length]}
                />
              ))}
            </Pie>

            <Tooltip contentStyle={tooltipEstilo} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

// Resumen general del administrador.
export default function EstadisticasAdmin({
  datos
}: {
  datos: Resumen;
}) {
  return (
    <div className="admin-estadisticas">

      <div className="admin-introduccion">
        <h2>Resumen administrativo</h2>
        <p>Indicadores generales de BabelGames</p>
      </div>

      <div className="admin-indicadores">

        <article className="admin-indicador">
          <span>Ingresos · últimos 12 meses</span>
          <strong>{moneda(sumar(datos.ventas))}</strong>
          <small>Compras completadas</small>
        </article>

        <article className="admin-indicador">
          <span>Usuarios registrados</span>
          <strong>{sumar(datos.cuentas)}</strong>
          <small>Todos los perfiles</small>
        </article>

        <article className="admin-indicador">
          <span>Videojuegos</span><strong>{datos.total_videojuegos}</strong><small>Catálogo registrado</small>
        </article>
        <article className="admin-indicador">
          <span>Ventas</span><strong>{datos.total_ventas}</strong><small>Compras completadas</small>
        </article>

      </div>

      {/* Gráfico de ventas mensuales */}
      <section className="admin-grafico">
        <h2>Ingresos mensuales</h2>
        <p>Comportamiento de las ventas</p>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={datos.ventas}>

            <defs>
              <linearGradient
                id="gradienteVentas"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--admin-rojo)"
                  stopOpacity={0.6}
                />
                <stop
                  offset="100%"
                  stopColor="var(--admin-rojo)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="var(--admin-borde)"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="etiqueta"
              tick={{
                fill: "var(--admin-texto-secundario)",
                fontSize: 11
              }}
            />

            <YAxis
              tick={{
                fill: "var(--admin-texto-secundario)",
                fontSize: 11
              }}
            />

            <Tooltip
              contentStyle={tooltipEstilo}
              formatter={(valor) =>
                moneda(Number(valor ?? 0))
              }
            />

            <Area
              type="monotone"
              dataKey="valor"
              name="Ingresos"
              stroke="var(--admin-acento)"
              strokeWidth={3}
              fill="url(#gradienteVentas)"
            />

          </AreaChart>
        </ResponsiveContainer>
      </section>

      {/* Distribución de usuarios y reclamos */}
      <div className="admin-graficos-secundarios">

        <GraficoCircular
          titulo="Usuarios por rol"
          datos={datos.cuentas}
        />

        <GraficoCircular
          titulo="Reclamos por estado"
          datos={datos.reclamos}
        />

      </div>

      <p className="admin-fuente">
        Estadísticas procesadas con Pandas ·
        Datos de PostgreSQL
      </p>

    </div>
  );
}
