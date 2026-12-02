import { Materia } from '../../entidad/Materia.js';
import { ErrorValidacion } from '../../negocio/delegate/ErrorValidacion.js';
import { PromediosHelper } from '../helper/PromediosHelper.js';

/**
 * Estado y acciones de la pantalla (equivale al BeanUI de la versión JSF). No toca el DOM:
 * avisa con `alCambiar` y la página se vuelve a dibujar.
 */
export class PromediosBeanUI {
    #helper = new PromediosHelper();
    #alCambiar;

    materias = [];
    materiaActual = null;      // la que se edita en el diálogo (copia de trabajo)
    indiceEdicion = -1;        // -1 = materia nueva
    resultado = null;
    mensaje = null;            // aviso general (errores del cálculo)
    errorDialogo = null;       // error de validación del diálogo

    constructor(alCambiar = () => {}) {
        this.#alCambiar = alCambiar;
    }

    get dialogoAbierto() {
        return this.materiaActual !== null;
    }

    get opcionesMaterias() {
        const excluidas = new Set(this.materias.filter((_, i) => i !== this.indiceEdicion).map((m) => m.nombre));
        return this.#helper.opcionesPorSemestre('', excluidas);
    }

    get creditosElegidos() {
        const plan = this.materiaActual?.nombre ? this.#helper.buscarMateria(this.materiaActual.nombre) : null;
        return plan ? plan : null;
    }

    situacionDe(materia) {
        return this.#helper.situacionDe(materia);
    }

    nueva() {
        this.materiaActual = new Materia();
        this.indiceEdicion = -1;
        this.errorDialogo = null;
        this.#notificar();
    }

    editar(indice) {
        this.materiaActual = this.materias[indice].copia();
        this.indiceEdicion = indice;
        this.errorDialogo = null;
        this.#notificar();
    }

    cancelar() {
        this.materiaActual = null;
        this.errorDialogo = null;
        this.#notificar();
    }

    guardar() {
        try {
            const otras = this.materias.filter((_, i) => i !== this.indiceEdicion);
            this.#helper.validarMateria(this.materiaActual, otras);
            if (this.indiceEdicion < 0) this.materias.push(this.materiaActual);
            else this.materias[this.indiceEdicion] = this.materiaActual;
            this.materiaActual = null;
            this.errorDialogo = null;
            this.resultado = null;
            this.mensaje = null;
        } catch (e) {
            if (!(e instanceof ErrorValidacion)) throw e;
            this.errorDialogo = e.message;
        }
        this.#notificar();
    }

    eliminar(indice) {
        this.materias.splice(indice, 1);
        this.resultado = null;
        this.mensaje = null;
        this.#notificar();
    }

    limpiar() {
        this.materias = [];
        this.resultado = null;
        this.mensaje = null;
        this.#notificar();
    }

    calcular() {
        try {
            this.resultado = this.#helper.calcular(this.materias);
            this.mensaje = null;
        } catch (e) {
            if (!(e instanceof ErrorValidacion)) throw e;
            this.resultado = null;
            this.mensaje = e.message;
        }
        this.#notificar();
    }

    #notificar() {
        this.#alCambiar();
    }
}
