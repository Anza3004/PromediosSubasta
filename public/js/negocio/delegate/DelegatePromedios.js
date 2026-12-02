import { CatalogoMaterias } from './CatalogoMaterias.js';
import { ErrorValidacion } from './ErrorValidacion.js';
import { ResultadoSubasta } from './ResultadoSubasta.js';

/**
 * Reglas del puntaje para la subasta.
 *
 *  - Las materias se eligen del plan de estudios (CatalogoMaterias); la clave y los créditos salen del catálogo.
 *  - Promedio ponderado por créditos, solo con las materias que tienen calificación (las NP no cuentan).
 *  - Puntaje = (promedio x 100) - (reprobadas x 500) + extraordinarios (100 + calificación de cada uno).
 *  - Reprobadas = materias en NP + materias que presentaron extraordinario.
 *  - Sin reprobadas: +10000 puntos.
 *
 * Los cálculos usan enteros (BigInt) para redondear medio punto hacia arriba sin errores de punto flotante.
 */
const ESCALA = 1_000_000n; // las calificaciones se llevan con 6 decimales de precisión exacta

const aEscala = (valor) => BigInt(Math.round(valor * 1e6));

/** Cociente a / b (enteros positivos) redondeado con HALF_UP. */
const dividirRedondeando = (a, b) => (2n * a + b) / (2n * b);

const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);

export class DelegatePromedios {
    static MAX_MATERIAS = 30;
    static PENALIZACION_POR_REPROBADA = 500;
    static BASE_EXTRAORDINARIO = 100;
    static BONO_SIN_REPROBADAS = 10000;

    /** Todas las materias del plan de estudios, en el orden del mapa curricular. */
    listarMaterias() {
        return CatalogoMaterias.listar();
    }

    /** Busca una materia del plan por su nombre (sin distinguir mayúsculas ni acentos); null si no existe. */
    buscarMateria(nombre) {
        return CatalogoMaterias.buscarPorNombre(nombre);
    }

    /** Materias cuyo nombre o clave contienen el texto. */
    filtrarMaterias(texto) {
        return CatalogoMaterias.filtrar(texto);
    }

    /**
     * Valida una materia y verifica que no esté repetida entre `otras` (las demás ya capturadas).
     * Lanza ErrorValidacion con un mensaje para el usuario si algo falla.
     */
    validarMateriaEnLista(materia, otras) {
        this.validarMateria(materia);
        for (const otra of otras ?? []) {
            if (otra !== materia && materia.nombre === otra.nombre) {
                throw new ErrorValidacion(`«${materia.nombre}» ya está en la lista`);
            }
        }
    }

    /**
     * Valida una materia y la deja normalizada: el nombre queda como en el plan de estudios, la clave y los
     * créditos se toman del catálogo y, si es NP, se limpian la calificación y el extraordinario.
     */
    validarMateria(materia) {
        if (!materia) {
            throw new ErrorValidacion('No hay materia que validar');
        }
        const nombre = typeof materia.nombre === 'string' && materia.nombre.trim() !== '' ? materia.nombre.trim() : null;
        if (nombre === null) {
            throw new ErrorValidacion('Elige una materia del plan de estudios');
        }
        const plan = CatalogoMaterias.buscarPorNombre(nombre);
        if (plan === null) {
            throw new ErrorValidacion(`«${nombre}» no está en el plan de estudios`);
        }

        if (materia.np) {
            materia.calificacion = null;
            materia.extraordinario = null;
        } else {
            if (materia.calificacion === null || materia.calificacion === undefined) {
                throw new ErrorValidacion('Captura la calificación (0 a 100) o marca la materia como NP');
            }
            this.#validarRango(materia.calificacion, 'La calificación');
            if (materia.extraordinario !== null && materia.extraordinario !== undefined) {
                this.#validarRango(materia.extraordinario, 'La calificación del extraordinario');
            }
        }
        materia.nombre = plan.nombre;
        materia.clave = plan.clave;
        materia.creditos = plan.creditos;
    }

    /** Calcula el puntaje de la subasta con la lista de materias capturadas. */
    calcular(materias) {
        if (!materias || materias.length === 0) {
            throw new ErrorValidacion('Agrega al menos una materia');
        }
        if (materias.length > DelegatePromedios.MAX_MATERIAS) {
            throw new ErrorValidacion(`Solo se pueden capturar hasta ${DelegatePromedios.MAX_MATERIAS} materias`);
        }
        const vistas = new Set();
        for (const m of materias) {
            this.validarMateria(m);
            if (vistas.has(m.nombre)) {
                throw new ErrorValidacion(`«${m.nombre}» está repetida en la lista`);
            }
            vistas.add(m.nombre);
        }

        let sumaCalifPorCreditos = 0n;
        let sumaExtra = 0n;
        let sumaCreditos = 0n;
        let materiasConCalificacion = 0;
        let materiasNp = 0;
        let conExtraordinario = 0;

        for (const m of materias) {
            if (m.np) {
                materiasNp++;                       // NP: no entra al promedio
                continue;
            }
            materiasConCalificacion++;
            sumaCalifPorCreditos += aEscala(m.calificacion) * BigInt(m.creditos);
            sumaCreditos += BigInt(m.creditos);
            if (m.extraordinario !== null && m.extraordinario !== undefined) {
                conExtraordinario++;
                sumaExtra += BigInt(DelegatePromedios.BASE_EXTRAORDINARIO) * ESCALA + aEscala(m.extraordinario);
            }
        }

        let puntosPromedio = 0;
        if (sumaCreditos > 0n) {
            // (promedio x 100) redondeado = promedio con 2 decimales expresado en centésimas
            puntosPromedio = Number(dividirRedondeando(sumaCalifPorCreditos, sumaCreditos * (ESCALA / 100n)));
        }
        const promedioPonderado = puntosPromedio / 100;

        const reprobadas = materiasNp + conExtraordinario;
        const penalizacion = reprobadas * DelegatePromedios.PENALIZACION_POR_REPROBADA;
        const puntosExtra = Number(dividirRedondeando(sumaExtra, ESCALA));
        const bono = reprobadas === 0 ? DelegatePromedios.BONO_SIN_REPROBADAS : 0;
        const puntos = puntosPromedio - penalizacion + puntosExtra + bono;

        return new ResultadoSubasta({
            promedioPonderado, materiasConCalificacion, materiasNp, conExtraordinario,
            puntosPromedio, penalizacion, puntosExtra, bono, puntos,
        });
    }

    #validarRango(valor, campo) {
        if (!esNumero(valor) || valor < 0 || valor > 100) {
            throw new ErrorValidacion(`${campo} debe estar entre 0 y 100`);
        }
    }
}
