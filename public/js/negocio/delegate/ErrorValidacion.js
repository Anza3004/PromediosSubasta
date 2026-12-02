/** Error con un mensaje pensado para mostrarse al usuario (equivale a IllegalArgumentException en la versión Java). */
export class ErrorValidacion extends Error {
    constructor(mensaje) {
        super(mensaje);
        this.name = 'ErrorValidacion';
    }
}
