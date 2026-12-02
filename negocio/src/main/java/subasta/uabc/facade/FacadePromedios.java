package subasta.uabc.facade;

import subasta.uabc.delegate.DelegatePromedios;
import subasta.uabc.delegate.ResultadoSubasta;
import subasta.uabc.entity.Materia;
import subasta.uabc.entity.MateriaPlan;

import java.util.List;

public class FacadePromedios {

    private final DelegatePromedios delegatePromedios;

    public FacadePromedios() {
        this.delegatePromedios = new DelegatePromedios();
    }

    public List<MateriaPlan> listarMaterias() {
        return delegatePromedios.listarMaterias();
    }

    public MateriaPlan buscarMateria(String nombre) {
        return delegatePromedios.buscarMateria(nombre);
    }

    public void validarMateria(Materia materia, List<Materia> otras) {
        delegatePromedios.validarMateria(materia, otras);
    }

    public ResultadoSubasta calcular(List<Materia> materias) {
        return delegatePromedios.calcular(materias);
    }
}
