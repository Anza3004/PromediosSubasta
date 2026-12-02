package ui;

import helper.PromediosHelper;
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.SessionScoped;
import jakarta.faces.application.FacesMessage;
import jakarta.faces.context.FacesContext;
import jakarta.faces.model.SelectItem;
import jakarta.faces.model.SelectItemGroup;
import jakarta.inject.Named;
import org.primefaces.PrimeFaces;
import subasta.uabc.delegate.DelegatePromedios;
import subasta.uabc.delegate.ResultadoSubasta;
import subasta.uabc.entity.Materia;
import subasta.uabc.entity.MateriaPlan;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Pantalla de Promedios: elegir materias del plan de estudios, calcular el promedio y el puntaje de la subasta. */
@Named("promediosUI")
@SessionScoped
public class PromediosBeanUI implements Serializable {

    private static final String[] ROMANOS = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"};

    private final PromediosHelper helper = new PromediosHelper();

    private List<Materia> materias = new ArrayList<>();

    /** Materia que se está registrando o editando en el formulario. */
    private Materia materia;

    /** Posición en la lista de la materia que se edita; -1 cuando se registra una nueva. */
    private int indiceEdicion = -1;

    private ResultadoSubasta resultado;

    @PostConstruct
    public void init() {
        nueva();
    }

    public void nueva() {
        materia = new Materia();
        indiceEdicion = -1;
    }

    public void editar(Materia seleccionada) {
        Materia copia = new Materia();
        copia.setNombre(seleccionada.getNombre());
        copia.setClave(seleccionada.getClave());
        copia.setCreditos(seleccionada.getCreditos());
        copia.setCalificacion(seleccionada.getCalificacion());
        copia.setNp(seleccionada.isNp());
        copia.setExtraordinario(seleccionada.getExtraordinario());
        materia = copia;
        indiceEdicion = materias.indexOf(seleccionada);
    }

    public void guardar() {
        try {
            boolean esNueva = indiceEdicion < 0;
            if (esNueva && materias.size() >= DelegatePromedios.MAX_MATERIAS) {
                throw new IllegalArgumentException(
                        "Solo se pueden capturar hasta " + DelegatePromedios.MAX_MATERIAS + " materias");
            }
            List<Materia> otras = new ArrayList<>(materias);
            if (!esNueva) {
                otras.remove(indiceEdicion);      // la que se edita no cuenta como repetida
            }
            helper.validarMateria(materia, otras);
            if (esNueva) {
                materias.add(materia);
            } else {
                materias.set(indiceEdicion, materia);
            }
            resultado = null;       // el resultado anterior ya no corresponde a la lista
            mensaje(FacesMessage.SEVERITY_INFO, esNueva ? "Materia agregada" : "Materia modificada",
                    materia.getNombre());
            PrimeFaces.current().ajax().addCallbackParam("guardado", true);
            nueva();
        } catch (IllegalArgumentException ex) {
            mensaje(FacesMessage.SEVERITY_WARN, "No se pudo guardar", ex.getMessage());
        } catch (RuntimeException ex) {
            mensaje(FacesMessage.SEVERITY_ERROR, "Error al guardar la materia", ex.getMessage());
        }
    }

    public void eliminar(Materia seleccionada) {
        materias.remove(seleccionada);
        resultado = null;
        mensaje(FacesMessage.SEVERITY_INFO, "Materia eliminada", seleccionada.getNombre());
    }

    public void calcular() {
        try {
            resultado = helper.calcular(materias);
        } catch (IllegalArgumentException ex) {
            resultado = null;
            mensaje(FacesMessage.SEVERITY_WARN, "No se pudo calcular", ex.getMessage());
        } catch (RuntimeException ex) {
            resultado = null;
            mensaje(FacesMessage.SEVERITY_ERROR, "Error al calcular el puntaje", ex.getMessage());
        }
    }

    public void limpiar() {
        materias = new ArrayList<>();
        resultado = null;
        nueva();
        mensaje(FacesMessage.SEVERITY_INFO, "Captura reiniciada", "Puedes empezar de nuevo");
    }

    /**
     * Materias del plan de estudios para la lista desplegable, agrupadas por semestre. No incluye las que ya
     * están en la lista (salvo la que se está editando).
     */
    public List<SelectItem> getOpcionesMaterias() {
        Set<String> usadas = new HashSet<>();
        for (int i = 0; i < materias.size(); i++) {
            if (i != indiceEdicion) {
                usadas.add(materias.get(i).getNombre());
            }
        }

        List<SelectItem> grupos = new ArrayList<>();
        List<SelectItem> actuales = new ArrayList<>();
        MateriaPlan primera = null;
        int semestre = 0;
        for (MateriaPlan plan : helper.listarMaterias()) {
            if (plan.getSemestre() != semestre) {
                cerrarGrupo(grupos, primera, actuales);
                actuales = new ArrayList<>();
                primera = plan;
                semestre = plan.getSemestre();
            }
            if (!usadas.contains(plan.getNombre())) {
                actuales.add(new SelectItem(plan.getNombre(), etiqueta(plan)));
            }
        }
        cerrarGrupo(grupos, primera, actuales);
        return grupos;
    }

    /** Créditos de la materia elegida en el formulario; null si todavía no se elige ninguna. */
    public Integer getCreditosElegidos() {
        MateriaPlan plan = helper.buscarMateria(materia == null ? null : materia.getNombre());
        return plan == null ? null : plan.getCreditos();
    }

    private void cerrarGrupo(List<SelectItem> grupos, MateriaPlan primera, List<SelectItem> items) {
        if (primera == null || items.isEmpty()) {
            return;
        }
        SelectItemGroup grupo = new SelectItemGroup(
                "Semestre " + ROMANOS[primera.getSemestre()] + " · Etapa " + primera.getEtapa());
        grupo.setSelectItems(items.toArray(new SelectItem[0]));
        grupos.add(grupo);
    }

    private static String etiqueta(MateriaPlan plan) {
        return (plan.getClave() == null ? "" : plan.getClave() + " · ") + plan.getNombre()
                + (plan.isOptativa() ? " (optativa)" : "");
    }

    private void mensaje(FacesMessage.Severity severidad, String resumen, String detalle) {
        FacesContext.getCurrentInstance().addMessage(null, new FacesMessage(severidad, resumen, detalle));
    }

    public List<Materia> getMaterias() {
        return materias;
    }

    public Materia getMateria() {
        return materia;
    }

    public void setMateria(Materia materia) {
        this.materia = materia;
    }

    public ResultadoSubasta getResultado() {
        return resultado;
    }

    public int getMaxMaterias() {
        return DelegatePromedios.MAX_MATERIAS;
    }
}
