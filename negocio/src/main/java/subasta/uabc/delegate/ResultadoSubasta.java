package subasta.uabc.delegate;

import java.io.Serializable;
import java.math.BigDecimal;

/** Resultado del cálculo del puntaje para la subasta, con el desglose que se muestra en pantalla. */
public class ResultadoSubasta implements Serializable {

    private final BigDecimal promedioPonderado;
    private final int materiasConCalificacion;
    private final int materiasNp;
    private final int conExtraordinario;
    private final int puntosPromedio;
    private final int penalizacion;
    private final int puntosExtra;
    private final int bono;
    private final int puntos;

    public ResultadoSubasta(BigDecimal promedioPonderado, int materiasConCalificacion, int materiasNp,
                            int conExtraordinario, int puntosPromedio, int penalizacion, int puntosExtra,
                            int bono, int puntos) {
        this.promedioPonderado = promedioPonderado;
        this.materiasConCalificacion = materiasConCalificacion;
        this.materiasNp = materiasNp;
        this.conExtraordinario = conExtraordinario;
        this.puntosPromedio = puntosPromedio;
        this.penalizacion = penalizacion;
        this.puntosExtra = puntosExtra;
        this.bono = bono;
        this.puntos = puntos;
    }

    /** Promedio ponderado por créditos, con 2 decimales, solo de las materias con calificación. */
    public BigDecimal getPromedioPonderado() {
        return promedioPonderado;
    }

    public int getMateriasConCalificacion() {
        return materiasConCalificacion;
    }

    public int getMateriasNp() {
        return materiasNp;
    }

    public int getConExtraordinario() {
        return conExtraordinario;
    }

    /** Reprobadas: las NP más las que presentaron extraordinario. */
    public int getReprobadas() {
        return materiasNp + conExtraordinario;
    }

    /** (Promedio ponderado x 100), redondeado. */
    public int getPuntosPromedio() {
        return puntosPromedio;
    }

    /** Puntos que se restan por reprobadas (reprobadas x 500). */
    public int getPenalizacion() {
        return penalizacion;
    }

    /** Suma por extraordinarios (100 + calificación de cada uno), redondeada. */
    public int getPuntosExtra() {
        return puntosExtra;
    }

    /** 10000 si no se reprobó ninguna materia; 0 en otro caso. */
    public int getBono() {
        return bono;
    }

    public int getPuntos() {
        return puntos;
    }

    public boolean isSinReprobadas() {
        return getReprobadas() == 0;
    }

    /** Todas las materias quedaron en NP: no hay promedio que calcular. */
    public boolean isSinPromedio() {
        return materiasConCalificacion == 0;
    }
}
