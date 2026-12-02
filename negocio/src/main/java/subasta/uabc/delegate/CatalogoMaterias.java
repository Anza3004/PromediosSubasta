package subasta.uabc.delegate;

import subasta.uabc.entity.MateriaPlan;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Catálogo de materias del plan de estudios de la Licenciatura en Sistemas Computacionales (FIM UABC),
 * transcrito del mapa curricular. Las optativas son las materias sombreadas del mapa.
 */
public final class CatalogoMaterias {

    private static final List<MateriaPlan> MATERIAS = List.of(
            // ---------- Semestre I ----------
            ob(1, "44151", "Introducción a los sistemas computacionales", 6),
            ob(1, "44152", "Diseño de interfaz de usuario", 9),
            ob(1, "44153", "Programación estructurada", 8),
            ob(1, "44154", "Comprensión lectora y redacción indirecta", 5),
            ob(1, "44155", "English for information technology I", 5),
            ob(1, "33524", "Álgebra superior", 7),

            // ---------- Semestre II ----------
            ob(2, "44156", "Probabilidad y estadística", 7),
            ob(2, "44157", "Arquitectura de computadoras", 7),
            ob(2, "44158", "Programación orientada a objetos I", 8),
            ob(2, "44159", "Contabilidad", 6),
            ob(2, "44160", "English for information technology II", 5),
            ob(2, "33523", "Cálculo diferencial", 7),
            op(2, "44193", "Métodos numéricos", 7),
            op(2, "44194", "Temas selectos de sistemas computacionales", 5),
            op(2, "34948", "Cálculo multivariable", 7),

            // ---------- Semestre III ----------
            ob(3, "44161", "Reingeniería de procesos", 6),
            ob(3, "44162", "Sistemas operativos", 4),
            ob(3, "44163", "Programación orientada a objetos II", 6),
            ob(3, "44164", "Análisis de costos", 6),
            ob(3, "44165", "Administración", 6),
            ob(3, "33530", "Cálculo integral", 7),
            op(3, "44195", "Investigación de operaciones", 6),
            op(3, "44196", "Marcos para la visualización de información", 4),
            op(3, "33538", "Electricidad y magnetismo", 7),

            // ---------- Semestre IV ----------
            ob(4, "44166", "Requerimientos y diseño de software", 10),
            ob(4, "44167", "Redes de computadoras", 6),
            ob(4, "44168", "Algoritmos y estructuras de datos", 6),
            ob(4, "44169", "Bases de datos", 8),
            ob(4, "44170", "Ingeniería económica", 6),
            ob(4, "44171", "Matemáticas discretas", 6),
            op(4, "44197", "Intermediate english for IT", 5),
            op(4, "44198", "Ingeniería de usabilidad", 4),
            op(4, "44199", "Patrones de diseño", 6),

            // ---------- Semestre V ----------
            ob(5, "44172", "Desarrollo de software", 9),
            ob(5, "44173", "Conectividad", 8),
            ob(5, "44174", "Aplicaciones móviles", 6),
            ob(5, "44175", "Tópicos de programación", 5),
            ob(5, "44176", "Emprendimiento y liderazgo", 4),
            ob(5, "44177", "Inteligencia artificial", 6),
            op(5, "44204", "Lenguajes de programación interpretados", 5),
            op(5, "44203", "Sistemas operativos de red", 6),

            // ---------- Semestre VI ----------
            ob(6, "44178", "Administración de proyectos de software", 6),
            ob(6, "40023", "Cómputo en la nube", 6),
            ob(6, "44179", "Desarrollo web", 8),
            ob(6, "44180", "Administración de bases de datos", 6),
            ob(6, "44181", "Metodología de la investigación", 4),
            ob(6, "44182", "Modelos de aprendizaje computacional", 7),
            op(6, "44200", "Mercadotecnia de las tecnologías de la información", 6),
            op(6, "44201", "Ingeniería de pruebas", 6),
            op(6, "44202", "Aspectos sociales, legales y éticos de los sistemas computacionales", 4),

            // ---------- Semestre VII ----------
            ob(7, "44183", "Evaluación de procesos de software", 6),
            ob(7, "44184", "Administración y seguridad en redes", 7),
            ob(7, "44185", "Análisis del capital humano", 6),
            ob(7, "44186", "Bases de datos avanzadas", 6),
            ob(7, "44187", "Ética y desarrollo profesional", 4),
            op(7, "44205", "Tópicos selectos de aprendizaje profundo", 7),
            op(7, "44206", "Desarrollo web avanzado", 8),
            op(7, "44207", "Simulación", 6),

            // ---------- Semestre VIII ----------
            ob(8, "44188", "Aplicaciones y herramientas de sistemas innovadores", 4),
            ob(8, "44189", "Auditoría informática", 4),
            ob(8, "44190", "Evaluación y administración de proyectos", 7),
            ob(8, "44191", "Taller de evaluación formativa", 2),
            ob(8, null, "Prácticas profesionales", 10),
            op(8, "44208", "Cómputo suave", 6),
            op(8, "44209", "Cómputo paralelo y distribuido", 6),
            op(8, "44210", "Diseño de videojuegos", 6),
            op(8, "44211", "Inteligencia computacional para la optimización", 6));

    /** Índice por nombre normalizado (sin acentos ni mayúsculas) para buscar sin errores de captura. */
    private static final Map<String, MateriaPlan> POR_NOMBRE = new HashMap<>();

    static {
        for (MateriaPlan m : MATERIAS) {
            POR_NOMBRE.put(normalizar(m.getNombre()), m);
        }
    }

    private CatalogoMaterias() {
    }

    /** Todas las materias del plan, en el orden del mapa curricular. */
    public static List<MateriaPlan> listar() {
        return MATERIAS;
    }

    /** Busca una materia por su nombre, sin distinguir mayúsculas ni acentos. */
    public static Optional<MateriaPlan> buscarPorNombre(String nombre) {
        if (nombre == null) {
            return Optional.empty();
        }
        return Optional.ofNullable(POR_NOMBRE.get(normalizar(nombre)));
    }

    /** Materias de un semestre (1 a 8). */
    public static List<MateriaPlan> porSemestre(int semestre) {
        List<MateriaPlan> resultado = new ArrayList<>();
        for (MateriaPlan m : MATERIAS) {
            if (m.getSemestre() == semestre) {
                resultado.add(m);
            }
        }
        return resultado;
    }

    /** Materias cuyo nombre o clave contienen el texto, sin distinguir mayúsculas ni acentos. */
    public static List<MateriaPlan> filtrar(String texto) {
        String buscado = normalizar(texto == null ? "" : texto);
        List<MateriaPlan> resultado = new ArrayList<>();
        for (MateriaPlan m : MATERIAS) {
            boolean enNombre = normalizar(m.getNombre()).contains(buscado);
            boolean enClave = m.getClave() != null && m.getClave().contains(buscado);
            if (enNombre || enClave) {
                resultado.add(m);
            }
        }
        return resultado;
    }

    private static String normalizar(String texto) {
        String sinAcentos = Normalizer.normalize(texto.trim(), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sinAcentos.toLowerCase(Locale.ROOT);
    }

    private static MateriaPlan ob(int semestre, String clave, String nombre, int creditos) {
        return new MateriaPlan(clave, nombre, creditos, semestre, false);
    }

    private static MateriaPlan op(int semestre, String clave, String nombre, int creditos) {
        return new MateriaPlan(clave, nombre, creditos, semestre, true);
    }
}
