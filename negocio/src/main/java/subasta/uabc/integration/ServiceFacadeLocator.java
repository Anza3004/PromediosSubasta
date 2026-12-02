package subasta.uabc.integration;

import subasta.uabc.facade.FacadePromedios;

/** Punto de acceso de la vista a la capa de negocio (igual que en PuestoMariaIsabel). */
public class ServiceFacadeLocator {

    private static FacadePromedios facadePromedios;

    public static synchronized FacadePromedios getInstanceFacadePromedios() {
        if (facadePromedios == null) {
            facadePromedios = new FacadePromedios();
        }
        return facadePromedios;
    }
}
