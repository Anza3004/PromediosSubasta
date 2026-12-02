package subasta.uabc.delegate;

import org.junit.jupiter.api.Test;
import subasta.uabc.entity.MateriaPlan;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/** Verifica el catálogo contra los totales de créditos que trae la tabla del mapa curricular. */
class CatalogoMateriasTest {

    private static int creditosObligatorios(String etapa) {
        int suma = 0;
        for (MateriaPlan m : CatalogoMaterias.listar()) {
            if (!m.isOptativa() && (etapa == null || m.getEtapa().equals(etapa))) {
                suma += m.getCreditos();
            }
        }
        return suma;
    }

    @Test
    void losCreditosObligatoriosCoincidenConLaTablaDelPlan() {
        assertEquals(115, creditosObligatorios("Básica"));
        assertEquals(117, creditosObligatorios("Disciplinaria"));
        assertEquals(56, creditosObligatorios("Terminal"));     // 46 + 10 de prácticas profesionales
        assertEquals(288, creditosObligatorios(null));          // créditos obligatorios del programa
    }

    @Test
    void tieneLasMateriasEsperadas() {
        int obligatorias = 0;
        int optativas = 0;
        for (MateriaPlan m : CatalogoMaterias.listar()) {
            if (m.isOptativa()) {
                optativas++;
            } else {
                obligatorias++;
            }
        }
        assertEquals(46, obligatorias);
        assertEquals(21, optativas);
        assertEquals(67, CatalogoMaterias.listar().size());
    }

    @Test
    void noHayNombresNiClavesRepetidos() {
        Set<String> nombres = new HashSet<>();
        Set<String> claves = new HashSet<>();
        for (MateriaPlan m : CatalogoMaterias.listar()) {
            assertTrue(nombres.add(m.getNombre()));
            if (m.getClave() != null) {
                assertTrue(claves.add(m.getClave()));
            }
        }
    }

    @Test
    void cadaSemestreTieneSusMaterias() {
        for (int semestre = 1; semestre <= 6; semestre++) {
            assertEquals(6, countObligatorias(semestre));
        }
        assertEquals(5, countObligatorias(7));
        assertEquals(5, countObligatorias(8));
    }

    private static int countObligatorias(int semestre) {
        int n = 0;
        for (MateriaPlan m : CatalogoMaterias.porSemestre(semestre)) {
            if (!m.isOptativa()) {
                n++;
            }
        }
        return n;
    }

    @Test
    void buscaPorNombreSinImportarAcentosNiMayusculas() {
        MateriaPlan m = CatalogoMaterias.buscarPorNombre("  calculo DIFERENCIAL ").orElseThrow();

        assertEquals("Cálculo diferencial", m.getNombre());
        assertEquals("33523", m.getClave());
        assertEquals(7, m.getCreditos());
        assertTrue(CatalogoMaterias.buscarPorNombre("Física").isEmpty());
        assertTrue(CatalogoMaterias.buscarPorNombre(null).isEmpty());
    }

    @Test
    void filtraPorNombreOPorClave() {
        assertEquals(3, CatalogoMaterias.filtrar("calculo").size());   // diferencial, integral y multivariable
        List<MateriaPlan> porClave = CatalogoMaterias.filtrar("44169");
        assertEquals(1, porClave.size());
        assertEquals("Bases de datos", porClave.get(0).getNombre());
    }

    @Test
    void lasPracticasProfesionalesNoTienenClave() {
        MateriaPlan m = CatalogoMaterias.buscarPorNombre("Prácticas profesionales").orElseThrow();

        assertNull(m.getClave());
        assertEquals(10, m.getCreditos());
    }
}
