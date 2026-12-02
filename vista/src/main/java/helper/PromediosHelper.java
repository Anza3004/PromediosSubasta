package helper;

import subasta.uabc.delegate.ResultadoSubasta;
import subasta.uabc.entity.Materia;
import subasta.uabc.entity.MateriaPlan;
import subasta.uabc.integration.ServiceFacadeLocator;

import java.io.Serializable;
import java.util.List;

public class PromediosHelper implements Serializable {

    public List<MateriaPlan> listarMaterias() {
        return ServiceFacadeLocator.getInstanceFacadePromedios().listarMaterias();
    }

    public MateriaPlan buscarMateria(String nombre) {
        return ServiceFacadeLocator.getInstanceFacadePromedios().buscarMateria(nombre);
    }

    public void validarMateria(Materia materia, List<Materia> otras) {
        ServiceFacadeLocator.getInstanceFacadePromedios().validarMateria(materia, otras);
    }

    public ResultadoSubasta calcular(List<Materia> materias) {
        return ServiceFacadeLocator.getInstanceFacadePromedios().calcular(materias);
    }
}
