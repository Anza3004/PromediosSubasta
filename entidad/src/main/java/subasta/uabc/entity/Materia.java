package subasta.uabc.entity;

import java.io.Serializable;

/**
 * Una materia capturada para el cálculo. El nombre se elige del plan de estudios; la clave y los créditos
 * los asigna la capa de negocio a partir del catálogo.
 */
public class Materia implements Serializable {

    /** Nombre oficial de la materia, tal como está en el plan de estudios. */
    private String nombre;

    /** Clave de la materia (null en las prácticas profesionales). La asigna el catálogo. */
    private String clave;

    /** Créditos de la materia. Los asigna el catálogo. */
    private Integer creditos;

    /** Calificación ordinaria (0 a 100). Se ignora si la materia está en NP. */
    private Double calificacion;

    /** NP: reprobada sin presentar extraordinario. No entra al promedio. */
    private boolean np;

    /** Calificación del extraordinario (0 a 100); null si no lo presentó. */
    private Double extraordinario;

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getClave() {
        return clave;
    }

    public void setClave(String clave) {
        this.clave = clave;
    }

    public Integer getCreditos() {
        return creditos;
    }

    public void setCreditos(Integer creditos) {
        this.creditos = creditos;
    }

    public Double getCalificacion() {
        return calificacion;
    }

    public void setCalificacion(Double calificacion) {
        this.calificacion = calificacion;
    }

    public boolean isNp() {
        return np;
    }

    public void setNp(boolean np) {
        this.np = np;
    }

    public Double getExtraordinario() {
        return extraordinario;
    }

    public void setExtraordinario(Double extraordinario) {
        this.extraordinario = extraordinario;
    }
}
