
"""Procesamiento de estadísticas para el panel administrativo."""

import pandas as pd

from dao.gestion_dao import consultar


def obtener_estadisticas():
    # Consultamos las compras completadas de los últimos 12 meses.
    compras = consultar("""
        SELECT fecha_compra, total::float AS total
        FROM Compra
        WHERE estado = 'Completada'
        AND fecha_compra >=
            date_trunc('month', CURRENT_DATE) - interval '11 months'
        AND fecha_compra <
            date_trunc('month', CURRENT_DATE) + interval '1 month'
    """)

    # Convertimos los registros de PostgreSQL en un DataFrame.
    df_ventas = pd.DataFrame(
        compras,
        columns=["fecha_compra", "total"]
    )

    df_ventas["fecha_compra"] = pd.to_datetime(
        df_ventas["fecha_compra"]
    )

    df_ventas["total"] = pd.to_numeric(
        df_ventas["total"]
    )

    df_ventas["etiqueta"] = (
        df_ventas["fecha_compra"].dt.strftime("%Y-%m")
    )

    # Agrupamos las ventas por mes.
    ventas_mensuales = (
        df_ventas.groupby("etiqueta")["total"]
        .sum()
    )

    # Incluimos los meses sin ventas para completar el gráfico.
    fecha_actual = consultar(
        "SELECT CURRENT_DATE AS fecha"
    )[0]["fecha"]

    meses = pd.period_range(
        end=pd.Timestamp(fecha_actual).to_period("M"),
        periods=12,
        freq="M"
    ).astype(str)

    ventas_mensuales = (
        ventas_mensuales.reindex(meses, fill_value=0)
        .rename_axis("etiqueta")
        .reset_index(name="valor")
    )

    ventas_mensuales["valor"] = (
        ventas_mensuales["valor"].round(2).astype(float)
    )

    # Consultamos los estados de los reclamos.
    reclamos = consultar("""
        SELECT estado
        FROM Reclamo
    """)

    df_reclamos = pd.DataFrame(
        reclamos,
        columns=["estado"]
    )

    resumen_reclamos = (
        df_reclamos.groupby("estado")
        .size()
        .reset_index(name="valor")
        .rename(columns={"estado": "etiqueta"})
    )

    # Obtenemos la cantidad de usuarios por rol.
    cuentas = consultar("""
        SELECT nombre_rol AS etiqueta,
               count(id_usuario) AS valor
        FROM Rol LEFT JOIN Usuario USING(id_rol)
        GROUP BY 1
        ORDER BY 1
    """)

    totales = consultar("""SELECT (SELECT count(*) FROM Videojuego) AS total_videojuegos,
        (SELECT count(*) FROM Compra WHERE estado = 'Completada') AS total_ventas""")[0]

    # Devolvemos los resultados para los gráficos del frontend.
    return {
        "ventas": ventas_mensuales.to_dict(orient="records"),
        "reclamos": resumen_reclamos.to_dict(orient="records"),
        "cuentas": cuentas,
        **totales
    }
