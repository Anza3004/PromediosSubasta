import { DelegatePromedios } from '../delegate/DelegatePromedios.js';

/** Fachada de la capa de negocio: la vista solo habla con ella (nunca con el delegate directamente). */
export class FacadePromedios {
    #delegate = new DelegatePromedios();

    listarMaterias() {
        return this.#delegate.listarMaterias();
    }

    buscarMateria(nombre) {
        return this.#delegate.buscarMateria(nombre);
    }

    filtrarMaterias(texto) {
        return this.#delegate.filtrarMaterias(texto);
    }

    validarMateria(materia, otras) {
        this.#delegate.validarMateriaEnLista(materia, otras);
    }

    situacionDe(materia) {
        return this.#delegate.situacionDe(materia);
    }

    calcular(materias) {
        return this.#delegate.calcular(materias);
    }
}
