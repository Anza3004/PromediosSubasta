import { FacadePromedios } from '../facade/FacadePromedios.js';

let facadePromedios = null;

/** Localizador de fachadas (singleton perezoso), igual que en la versión Java. */
export const ServiceFacadeLocator = Object.freeze({
    getInstanceFacadePromedios() {
        if (facadePromedios === null) {
            facadePromedios = new FacadePromedios();
        }
        return facadePromedios;
    },
});
