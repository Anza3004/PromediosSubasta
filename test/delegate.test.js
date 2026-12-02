import test from 'node:test';
import assert from 'node:assert/strict';
import { Materia } from '../public/js/entidad/Materia.js';
import { DelegatePromedios } from '../public/js/negocio/delegate/DelegatePromedios.js';
import { ErrorValidacion } from '../public/js/negocio/delegate/ErrorValidacion.js';
import { CatalogoMaterias } from '../public/js/negocio/delegate/CatalogoMaterias.js';

const delegate = new DelegatePromedios();
const S = DelegatePromedios.SITUACION;
const ord = (nombre, calificacion) => new Materia({ nombre, calificacion });
const ext = (nombre, extraordinario) => new Materia({ nombre, extraordinario, modo: Materia.EXTRAORDINARIO });
const np = (nombre) => new Materia({ nombre, modo: Materia.NP });
const invalido = (fn) => assert.throws(fn, ErrorValidacion);

test('caso mixto: la materia de extraordinario entra al promedio con la calificación del extraordinario', () => {
    const r = delegate.calcular([
        ord('Reingeniería de procesos', 90),
        ord('Sistemas operativos', 85.5),
        np('Programación orientada a objetos II'),
        ext('Análisis de costos', 70),
        ord('Administración', 100),
    ]);
    assert.equal(r.promedioPonderado, 86.45);       // (540 + 342 + 420 + 600) / 22 = 1902 / 22
    assert.equal(r.puntosPromedio, 8645);
    assert.equal(r.reprobadas, 2);
    assert.equal(r.penalizacion, 1000);
    assert.equal(r.puntosExtra, 170);
    assert.equal(r.bono, 0);
    assert.equal(r.puntos, 7815);
    assert.equal(r.materiasConCalificacion, 4);
    assert.equal(r.materiasNp, 1);
});

test('sin reprobadas suma el bono', () => {
    const r = delegate.calcular([ord('Probabilidad y estadística', 90), ord('Contabilidad', 80)]);
    assert.equal(r.promedioPonderado, 85.38);       // 1110 / 13
    assert.ok(r.sinReprobadas);
    assert.equal(r.bono, 10000);
    assert.equal(r.puntos, 18538);
});

test('la materia NP no afecta el promedio', () => {
    const sinNp = delegate.calcular([ord('Álgebra superior', 90)]);
    const conNp = delegate.calcular([ord('Álgebra superior', 90), np('Cálculo diferencial')]);
    assert.equal(conNp.promedioPonderado, sinNp.promedioPonderado);
    assert.equal(conNp.reprobadas, 1);
    assert.equal(conNp.puntos, 9000 - 500);
});

test('todas en NP: sin promedio y puntaje negativo', () => {
    const r = delegate.calcular([np('Cálculo integral')]);
    assert.ok(r.sinPromedio);
    assert.equal(r.promedioPonderado, 0);
    assert.equal(r.puntos, -500);
});

test('el extraordinario conserva los decimales y redondea al final', () => {
    const r = delegate.calcular([ext('Contabilidad', 70.5)]);
    assert.equal(r.puntosExtra, 171);               // 100 + 70.5 = 170.5 -> 171
    assert.equal(r.puntosPromedio, 7050);
    assert.equal(r.puntos, 7050 - 500 + 171);
});

test('reprobada en extraordinario (menos de 60) entra al promedio y sigue sumando y restando', () => {
    const r = delegate.calcular([ext('Contabilidad', 59), ord('Administración', 100)]);
    assert.equal(r.promedioPonderado, 79.5);        // (59x6 + 100x6) / 12
    assert.equal(r.puntosPromedio, 7950);
    assert.equal(r.reprobadas, 1);
    assert.equal(r.puntosExtra, 159);
    assert.equal(r.puntos, 7950 - 500 + 159);
});

test('situación de cada materia: 60 aprueba en extraordinario, 59 reprueba', () => {
    assert.equal(delegate.situacionDe(ord('Contabilidad', 80)), S.ORDINARIO);
    assert.equal(delegate.situacionDe(ext('Contabilidad', 60)), S.EXTRA_APROBADA);
    assert.equal(delegate.situacionDe(ext('Contabilidad', 59)), S.EXTRA_REPROBADA);
    assert.equal(delegate.situacionDe(ext('Contabilidad', 100)), S.EXTRA_APROBADA);
    assert.equal(delegate.situacionDe(np('Contabilidad')), S.NP);
});

test('en extraordinario no cuenta la calificación ordinaria, aunque venga capturada', () => {
    const m = new Materia({ nombre: 'Contabilidad', calificacion: 80, extraordinario: 70, modo: Materia.EXTRAORDINARIO });
    delegate.validarMateria(m);
    assert.equal(m.calificacion, null);
    assert.equal(delegate.calcular([m]).promedioPonderado, 70);
});

test('en ordinario no cuenta el extraordinario, aunque venga capturado', () => {
    const m = new Materia({ nombre: 'Contabilidad', calificacion: 80, extraordinario: 70 });
    delegate.validarMateria(m);
    assert.equal(m.extraordinario, null);
    const r = delegate.calcular([m]);
    assert.equal(r.promedioPonderado, 80);
    assert.equal(r.conExtraordinario, 0);
});

test('una materia NP ignora las calificaciones capturadas', () => {
    const m = new Materia({ nombre: 'Contabilidad', calificacion: 70, extraordinario: 80, modo: Materia.NP });
    delegate.validarMateria(m);
    assert.equal(m.calificacion, null);
    assert.equal(m.extraordinario, null);
});

test('una ordinaria menor a 60 se rechaza; con 60 se acepta', () => {
    invalido(() => delegate.validarMateria(ord('Contabilidad', 59)));
    invalido(() => delegate.validarMateria(ord('Contabilidad', 59.9)));
    delegate.validarMateria(ord('Contabilidad', 60));
});

test('redondea medio punto hacia arriba sin error de flotante', () => {
    const r = delegate.calcular([ord('Contabilidad', 84.225)]);
    assert.equal(r.promedioPonderado, 84.23);
    assert.equal(r.puntosPromedio, 8423);           // 8422.5 -> 8423
});

test('la clave, los créditos y el nombre salen del plan de estudios', () => {
    const m = ord('  calculo diferencial ', 90);
    m.creditos = 99;                                // lo capturado a mano se sobrescribe
    delegate.validarMateria(m);
    assert.equal(m.nombre, 'Cálculo diferencial');
    assert.equal(m.clave, '33523');
    assert.equal(m.creditos, 7);
});

test('rechaza materias que no están en el plan', () => {
    invalido(() => delegate.validarMateria(ord('Física', 90)));
    invalido(() => delegate.validarMateria(ord('  ', 90)));
    invalido(() => delegate.validarMateria(ord(null, 90)));
});

test('rechaza calificaciones y modos inválidos', () => {
    invalido(() => delegate.validarMateria(ord('Contabilidad', null)));
    invalido(() => delegate.validarMateria(ord('Contabilidad', 101)));
    invalido(() => delegate.validarMateria(ord('Contabilidad', -1)));
    invalido(() => delegate.validarMateria(ord('Contabilidad', NaN)));
    invalido(() => delegate.validarMateria(ext('Contabilidad', null)));
    invalido(() => delegate.validarMateria(ext('Contabilidad', 120)));
    invalido(() => delegate.validarMateria(ext('Contabilidad', -5)));
    invalido(() => delegate.validarMateria(new Materia({ nombre: 'Contabilidad', calificacion: 80, modo: 'otro' })));
});

test('rechaza listas vacías', () => {
    invalido(() => delegate.calcular(null));
    invalido(() => delegate.calcular([]));
});

test('rechaza materias repetidas', () => {
    const yaCapturada = ord('Contabilidad', 80);
    delegate.validarMateria(yaCapturada);
    invalido(() => delegate.validarMateriaEnLista(ord('contabilidad', 90), [yaCapturada]));
    invalido(() => delegate.calcular([ord('Contabilidad', 80), ord('Contabilidad', 90)]));
});

test('permite editar una materia sin contarla como repetida', () => {
    const editada = ord('Contabilidad', 95);
    delegate.validarMateriaEnLista(editada, []);
    assert.equal(editada.nombre, 'Contabilidad');
});

test('rechaza más del máximo de materias', () => {
    const lista = CatalogoMaterias.listar().slice(0, DelegatePromedios.MAX_MATERIAS + 1).map((p) => ord(p.nombre, 80));
    invalido(() => delegate.calcular(lista));
});
