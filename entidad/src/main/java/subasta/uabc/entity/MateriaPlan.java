package subasta.uabc.entity;

import java.io.Serializable;

/** Una materia del plan de estudios (Licenciatura en Sistemas Computacionales, FIM UABC). */
public class MateriaPlan implements Serializable {

    private final String clave;
    private final String nombre;
    private final int creditos;
    private final int semestre;
    private final boolean optativa;

    /** @param clave puede ser null (las prácticas profesionales no traen clave en el mapa curricular). */
    public MateriaPlan(String clave, String nombre, int creditos, int semestre, boolean optativa) {
        this.clave = clave;
        this.nombre = nombre;
        this.creditos = creditos;
        this.semestre = semestre;
        this.optativa = optativa;
    }

    public String getClave() {
        return clave;
    }

    public String getNombre() {
        return nombre;
    }

    public int getCreditos() {
        return creditos;
    }

    /** Semestre del mapa curricular (1 a 8). */
    public int getSemestre() {
        return semestre;
    }

    public boolean isOptativa() {
        return optativa;
    }

    /** Etapa de formación: Básica (I-III), Disciplinaria (IV-VI) o Terminal (VII-VIII). */
    public String getEtapa() {
        if (semestre <= 3) {
            return "Básica";
        }
        return semestre <= 6 ? "Disciplinaria" : "Terminal";
    }
}
