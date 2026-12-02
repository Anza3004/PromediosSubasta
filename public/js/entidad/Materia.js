/**
 * Materia capturada por el usuario para el cálculo. Los créditos y la clave los pone el catálogo.
 *
 * Cada materia tiene un solo modo: ordinario (solo cuenta `calificacion`), extraordinario (solo cuenta
 * `extraordinario`) o NP (no hay calificación). Nunca se usan los dos campos al mismo tiempo.
 */
export class Materia {
    static ORDINARIO = 'ordinario';
    static EXTRAORDINARIO = 'extraordinario';
    static NP = 'np';

    constructor({ nombre = null, clave = null, creditos = null, calificacion = null, extraordinario = null,
                  modo = Materia.ORDINARIO } = {}) {
        this.nombre = nombre;
        this.clave = clave;
        this.creditos = creditos;
        this.calificacion = calificacion;       // calificación ordinaria (solo en modo ordinario)
        this.extraordinario = extraordinario;   // calificación del extraordinario (solo en modo extraordinario)
        this.modo = modo;
    }

    get np() {
        return this.modo === Materia.NP;
    }

    copia() {
        return new Materia(this);
    }
}
