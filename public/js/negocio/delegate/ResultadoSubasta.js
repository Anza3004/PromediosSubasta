/** Resultado del cálculo del puntaje para la subasta, con el desglose que se muestra en pantalla. */
export class ResultadoSubasta {
    constructor({ promedioPonderado, materiasConCalificacion, materiasNp, conExtraordinario,
                  puntosPromedio, penalizacion, puntosExtra, bono, puntos }) {
        this.promedioPonderado = promedioPonderado;           // Number con 2 decimales exactos (p. ej. 82.36)
        this.materiasConCalificacion = materiasConCalificacion;
        this.materiasNp = materiasNp;
        this.conExtraordinario = conExtraordinario;
        this.puntosPromedio = puntosPromedio;                 // (promedio x 100), redondeado
        this.penalizacion = penalizacion;                     // reprobadas x 500
        this.puntosExtra = puntosExtra;                       // Σ (100 + calificación del extraordinario)
        this.bono = bono;                                     // 10000 si no hay reprobadas
        this.puntos = puntos;
        Object.freeze(this);
    }

    /** Reprobadas: las NP más las que presentaron extraordinario. */
    get reprobadas() {
        return this.materiasNp + this.conExtraordinario;
    }

    get sinReprobadas() {
        return this.reprobadas === 0;
    }

    /** Todas las materias quedaron en NP: no hay promedio que calcular. */
    get sinPromedio() {
        return this.materiasConCalificacion === 0;
    }
}
