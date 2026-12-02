import { ServiceFacadeLocator } from '../../negocio/integration/ServiceFacadeLocator.js';

/** Helper de la vista: obtiene la fachada y adapta los datos para la pantalla. */
export class PromediosHelper {
    #facade = ServiceFacadeLocator.getInstanceFacadePromedios();

    /**
     * Materias del plan agrupadas por semestre para el selector, sin las que ya están en `excluidas`
     * (nombres) y filtradas por `texto` (nombre o clave).
     */
    opcionesPorSemestre(texto, excluidas = new Set()) {
        const grupos = new Map();
        for (const m of this.#facade.filtrarMaterias(texto)) {
            if (excluidas.has(m.nombre)) continue;
            if (!grupos.has(m.semestre)) grupos.set(m.semestre, []);
            grupos.get(m.semestre).push(m);
        }
        return [...grupos.entries()].map(([semestre, materias]) => ({ semestre, materias }));
    }

    buscarMateria(nombre) {
        return this.#facade.buscarMateria(nombre);
    }

    validarMateria(materia, otras) {
        this.#facade.validarMateria(materia, otras);
    }

    situacionDe(materia) {
        return this.#facade.situacionDe(materia);
    }

    calcular(materias) {
        return this.#facade.calcular(materias);
    }
}
