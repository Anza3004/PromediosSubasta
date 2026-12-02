package subasta.uabc.delegate;

import subasta.uabc.entity.Materia;
import subasta.uabc.entity.MateriaPlan;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Reglas del puntaje para la subasta.
 *
 * <ul>
 *   <li>Las materias se eligen del plan de estudios ({@link CatalogoMaterias}); la clave y los créditos
 *       salen del catálogo.</li>
 *   <li>Promedio ponderado por créditos, solo con las materias que tienen calificación (las NP no cuentan).</li>
 *   <li>Puntaje = (promedio x 100) - (reprobadas x 500) + extraordinarios (100 + calificación de cada uno).</li>
 *   <li>Reprobadas = materias en NP + materias que presentaron extraordinario.</li>
 *   <li>Sin reprobadas: +10000 puntos.</li>
 * </ul>
 */
public class DelegatePromedios {

    public static final int MAX_MATERIAS = 30;

    public static final int PENALIZACION_POR_REPROBADA = 500;
    public static final int BASE_EXTRAORDINARIO = 100;
    public static final int BONO_SIN_REPROBADAS = 10000;

    private static final BigDecimal CIEN = BigDecimal.valueOf(100);

    /** Todas las materias del plan de estudios, en el orden del mapa curricular. */
    public List<MateriaPlan> listarMaterias() {
        return CatalogoMaterias.listar();
    }

    /** Busca una materia del plan por su nombre (sin distinguir mayúsculas ni acentos); null si no existe. */
    public MateriaPlan buscarMateria(String nombre) {
        return CatalogoMaterias.buscarPorNombre(nombre).orElse(null);
    }

    /**
     * Valida una materia y verifica que no esté repetida entre {@code otras} (las demás ya capturadas).
     * Lanza {@link IllegalArgumentException} con un mensaje para el usuario si algo falla.
     */
    public void validarMateria(Materia materia, List<Materia> otras) {
        validarMateria(materia);
        if (otras == null) {
            return;
        }
        for (Materia otra : otras) {
            if (otra != materia && materia.getNombre().equals(otra.getNombre())) {
                throw new IllegalArgumentException("«" + materia.getNombre() + "» ya está en la lista");
            }
        }
    }

    /**
     * Valida una materia y la deja normalizada: el nombre queda como en el plan de estudios, la clave y los
     * créditos se toman del catálogo y, si es NP, se limpian la calificación y el extraordinario.
     */
    public void validarMateria(Materia materia) {
        if (materia == null) {
            throw new IllegalArgumentException("No hay materia que validar");
        }
        String nombre = vacioANulo(materia.getNombre());
        if (nombre == null) {
            throw new IllegalArgumentException("Elige una materia del plan de estudios");
        }
        MateriaPlan plan = CatalogoMaterias.buscarPorNombre(nombre).orElseThrow(
                () -> new IllegalArgumentException("«" + nombre + "» no está en el plan de estudios"));

        if (materia.isNp()) {
            materia.setCalificacion(null);
            materia.setExtraordinario(null);
        } else {
            if (materia.getCalificacion() == null) {
                throw new IllegalArgumentException("Captura la calificación (0 a 100) o marca la materia como NP");
            }
            validarRango(materia.getCalificacion(), "La calificación");
            if (materia.getExtraordinario() != null) {
                validarRango(materia.getExtraordinario(), "La calificación del extraordinario");
            }
        }
        materia.setNombre(plan.getNombre());
        materia.setClave(plan.getClave());
        materia.setCreditos(plan.getCreditos());
    }

    /** Calcula el puntaje de la subasta con la lista de materias capturadas. */
    public ResultadoSubasta calcular(List<Materia> materias) {
        if (materias == null || materias.isEmpty()) {
            throw new IllegalArgumentException("Agrega al menos una materia");
        }
        if (materias.size() > MAX_MATERIAS) {
            throw new IllegalArgumentException("Solo se pueden capturar hasta " + MAX_MATERIAS + " materias");
        }
        Set<String> vistas = new HashSet<>();
        for (Materia m : materias) {
            validarMateria(m);
            if (!vistas.add(m.getNombre())) {
                throw new IllegalArgumentException("«" + m.getNombre() + "» está repetida en la lista");
            }
        }

        BigDecimal sumaCalifPorCreditos = BigDecimal.ZERO;
        BigDecimal sumaExtra = BigDecimal.ZERO;
        int sumaCreditos = 0;
        int materiasConCalificacion = 0;
        int materiasNp = 0;
        int conExtraordinario = 0;

        for (Materia m : materias) {
            if (m.isNp()) {
                materiasNp++;                       // NP: no entra al promedio
                continue;
            }
            materiasConCalificacion++;
            sumaCalifPorCreditos = sumaCalifPorCreditos
                    .add(BigDecimal.valueOf(m.getCalificacion()).multiply(BigDecimal.valueOf(m.getCreditos())));
            sumaCreditos += m.getCreditos();
            if (m.getExtraordinario() != null) {
                conExtraordinario++;
                sumaExtra = sumaExtra.add(BigDecimal.valueOf(BASE_EXTRAORDINARIO))
                        .add(BigDecimal.valueOf(m.getExtraordinario()));
            }
        }

        BigDecimal promedio = BigDecimal.ZERO.setScale(2);
        int puntosPromedio = 0;
        if (sumaCreditos > 0) {
            BigDecimal creditos = BigDecimal.valueOf(sumaCreditos);
            promedio = sumaCalifPorCreditos.divide(creditos, 2, RoundingMode.HALF_UP);
            // Se redondea desde el valor sin recortar, para que coincida con (promedio x 100).
            puntosPromedio = sumaCalifPorCreditos.multiply(CIEN).divide(creditos, 0, RoundingMode.HALF_UP)
                    .intValueExact();
        }

        int reprobadas = materiasNp + conExtraordinario;
        int penalizacion = reprobadas * PENALIZACION_POR_REPROBADA;
        int puntosExtra = sumaExtra.setScale(0, RoundingMode.HALF_UP).intValueExact();
        int bono = reprobadas == 0 ? BONO_SIN_REPROBADAS : 0;
        int puntos = puntosPromedio - penalizacion + puntosExtra + bono;

        return new ResultadoSubasta(promedio, materiasConCalificacion, materiasNp, conExtraordinario,
                puntosPromedio, penalizacion, puntosExtra, bono, puntos);
    }

    private void validarRango(Double valor, String campo) {
        if (valor.isNaN() || valor.isInfinite() || valor < 0 || valor > 100) {
            throw new IllegalArgumentException(campo + " debe estar entre 0 y 100");
        }
    }

    private String vacioANulo(String texto) {
        if (texto == null) {
            return null;
        }
        String limpio = texto.trim();
        return limpio.isEmpty() ? null : limpio;
    }
}
