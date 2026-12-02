package subasta.uabc.delegate;

import org.junit.jupiter.api.Test;
import subasta.uabc.entity.Materia;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class DelegatePromediosTest {

    private final DelegatePromedios delegate = new DelegatePromedios();

    /** Los créditos y la clave los pone el catálogo, así que solo se captura el nombre y la calificación. */
    private static Materia materia(String nombre, Double calif, Double extra) {
        Materia m = new Materia();
        m.setNombre(nombre);
        m.setCalificacion(calif);
        m.setExtraordinario(extra);
        return m;
    }

    private static Materia np(String nombre) {
        Materia m = new Materia();
        m.setNombre(nombre);
        m.setNp(true);
        return m;
    }

    /** Caso mixto con materias reales de tercer semestre: una NP y una reprobada con extraordinario. */
    @Test
    void casoMixtoConNpYExtraordinario() {
        List<Materia> lista = List.of(
                materia("Reingeniería de procesos", 90.0, null),          // 6 créditos
                materia("Sistemas operativos", 85.5, null),               // 4 créditos
                np("Programación orientada a objetos II"),                // 6 créditos, NP
                materia("Análisis de costos", 55.0, 70.0),                // 6 créditos, extraordinario 70
                materia("Administración", 100.0, null));                  // 6 créditos

        ResultadoSubasta r = delegate.calcular(lista);

        // (90x6 + 85.5x4 + 55x6 + 100x6) / 22 = 1812 / 22
        assertEquals(new BigDecimal("82.36"), r.getPromedioPonderado());
        assertEquals(8236, r.getPuntosPromedio());
        assertEquals(2, r.getReprobadas());
        assertEquals(1000, r.getPenalizacion());
        assertEquals(170, r.getPuntosExtra());
        assertEquals(0, r.getBono());
        assertEquals(7406, r.getPuntos());
        assertEquals(4, r.getMateriasConCalificacion());
        assertEquals(1, r.getMateriasNp());
    }

    @Test
    void sinReprobadasSumaElBono() {
        ResultadoSubasta r = delegate.calcular(List.of(
                materia("Probabilidad y estadística", 90.0, null),        // 7 créditos
                materia("Contabilidad", 80.0, null)));                    // 6 créditos

        assertEquals(new BigDecimal("85.38"), r.getPromedioPonderado());  // 1110 / 13
        assertTrue(r.isSinReprobadas());
        assertEquals(10000, r.getBono());
        assertEquals(18538, r.getPuntos());
    }

    @Test
    void laMateriaNpNoAfectaElPromedio() {
        ResultadoSubasta sinNp = delegate.calcular(List.of(materia("Álgebra superior", 90.0, null)));
        ResultadoSubasta conNp = delegate.calcular(List.of(
                materia("Álgebra superior", 90.0, null), np("Cálculo diferencial")));

        assertEquals(sinNp.getPromedioPonderado(), conNp.getPromedioPonderado());
        assertEquals(1, conNp.getReprobadas());
        assertEquals(9000 - 500, conNp.getPuntos());
    }

    @Test
    void todasEnNpNoTienenPromedio() {
        ResultadoSubasta r = delegate.calcular(List.of(np("Cálculo integral")));

        assertTrue(r.isSinPromedio());
        assertEquals(new BigDecimal("0.00"), r.getPromedioPonderado());
        assertEquals(-500, r.getPuntos());
    }

    @Test
    void elExtraordinarioConservaLosDecimalesYRedondeaAlFinal() {
        ResultadoSubasta r = delegate.calcular(List.of(materia("Contabilidad", 50.0, 70.5)));

        assertEquals(171, r.getPuntosExtra());          // 100 + 70.5 = 170.5 -> 171
    }

    @Test
    void redondeaMedioPuntoHaciaArribaSinErrorDeFlotante() {
        ResultadoSubasta r = delegate.calcular(List.of(materia("Contabilidad", 84.225, null)));

        assertEquals(new BigDecimal("84.23"), r.getPromedioPonderado());
        assertEquals(8423, r.getPuntosPromedio());      // 8422.5 -> 8423
    }

    @Test
    void unaMateriaNpIgnoraLaCalificacionYElExtraordinarioCapturados() {
        Materia m = materia("Contabilidad", 70.0, 80.0);
        m.setNp(true);

        delegate.validarMateria(m, null);

        assertNull(m.getCalificacion());
        assertNull(m.getExtraordinario());
    }

    @Test
    void laClaveLosCreditosYElNombreSalenDelPlanDeEstudios() {
        Materia m = materia("  calculo diferencial ", 90.0, null);
        m.setCreditos(99);                               // lo capturado a mano se sobrescribe

        delegate.validarMateria(m, null);

        assertEquals("Cálculo diferencial", m.getNombre());
        assertEquals("33523", m.getClave());
        assertEquals(7, m.getCreditos());
    }

    @Test
    void rechazaMateriasQueNoEstanEnElPlan() {
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Física", 90.0, null), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("  ", 90.0, null), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia(null, 90.0, null), null));
    }

    @Test
    void rechazaCalificacionesInvalidas() {
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Contabilidad", null, null), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Contabilidad", 101.0, null), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Contabilidad", -1.0, null), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Contabilidad", 50.0, 120.0), null));
        assertThrows(IllegalArgumentException.class, () -> delegate.validarMateria(materia("Contabilidad", Double.NaN, null), null));
    }

    @Test
    void rechazaListasVacias() {
        assertThrows(IllegalArgumentException.class, () -> delegate.calcular(null));
        assertThrows(IllegalArgumentException.class, () -> delegate.calcular(new ArrayList<>()));
    }

    @Test
    void rechazaMateriasRepetidas() {
        Materia yaCapturada = materia("Contabilidad", 80.0, null);
        delegate.validarMateria(yaCapturada, null);

        assertThrows(IllegalArgumentException.class,
                () -> delegate.validarMateria(materia("contabilidad", 90.0, null), List.of(yaCapturada)));
        assertThrows(IllegalArgumentException.class, () -> delegate.calcular(List.of(
                materia("Contabilidad", 80.0, null), materia("Contabilidad", 90.0, null))));
    }

    @Test
    void permiteEditarUnaMateriaSinContarlaComoRepetida() {
        Materia original = materia("Contabilidad", 80.0, null);
        delegate.validarMateria(original, null);
        Materia editada = materia("Contabilidad", 95.0, null);

        delegate.validarMateria(editada, List.of());      // la original ya no está entre "las demás"

        assertEquals("Contabilidad", editada.getNombre());
    }

    @Test
    void rechazaMasDelMaximoDeMaterias() {
        List<Materia> lista = new ArrayList<>();
        for (int i = 0; i <= DelegatePromedios.MAX_MATERIAS; i++) {
            lista.add(materia(CatalogoMaterias.listar().get(i).getNombre(), 80.0, null));
        }

        assertThrows(IllegalArgumentException.class, () -> delegate.calcular(lista));
    }
}
