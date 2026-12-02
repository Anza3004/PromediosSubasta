/** Materia del plan de estudios (inmutable). La clave es nula en las que no la tienen (Prácticas profesionales). */
export class MateriaPlan {
    constructor(clave, nombre, creditos, semestre, optativa) {
        this.clave = clave;
        this.nombre = nombre;
        this.creditos = creditos;
        this.semestre = semestre;
        this.optativa = optativa;
        Object.freeze(this);
    }

    /** Básica (semestres 1-3), Disciplinaria (4-6) o Terminal (7-8). */
    get etapa() {
        if (this.semestre <= 3) return 'Básica';
        if (this.semestre <= 6) return 'Disciplinaria';
        return 'Terminal';
    }
}
