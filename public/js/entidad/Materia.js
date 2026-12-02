/** Materia capturada por el usuario para el cálculo. Los créditos y la clave los pone el catálogo. */
export class Materia {
    constructor({ nombre = null, clave = null, creditos = null, calificacion = null, np = false, extraordinario = null } = {}) {
        this.nombre = nombre;
        this.clave = clave;
        this.creditos = creditos;
        this.calificacion = calificacion;
        this.np = np;
        this.extraordinario = extraordinario;
    }

    copia() {
        return new Materia(this);
    }
}
