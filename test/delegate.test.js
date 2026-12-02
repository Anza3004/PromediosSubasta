import test from 'node:test';
import assert from 'node:assert/strict';
import { Materia } from '../public/js/entidad/Materia.js';
import { DelegatePromedios } from '../public/js/negocio/delegate/DelegatePromedios.js';
import { ErrorValidacion } from '../public/js/negocio/delegate/ErrorValidacion.js';
import { CatalogoMaterias } from '../public/js/negocio/delegate/CatalogoMaterias.js';

const delegate = new DelegatePromedios();
const materia = (nombre, calificacion, extraordinario = null) => new Materia({ nombre, calificacion, extraordinario });
const np = (nombre) => new Materia({ nombre, np: true });
const invalido = (fn) => assert.throws(fn, ErrorValidacion);

test('caso mixto con NP y extraordinario', () => {
    const r = delegate.calcular([
        materia('Reingeniería de procesos', 90),
        materia('Sistemas operativos', 85.5),
        np('Programación orientada a objetos II'),
        materia('Análisis de costos', 55, 70),
        materia('Administración', 100),
    ]);
    assert.equal(r.promedioPonderado, 82.36);       // 1812 / 22
    assert.equal(r.puntosPromedio, 8236);
    assert.equal(r.reprobadas, 2);
    assert.equal(r.penalizacion, 1000);
    assert.equal(r.puntosExtra, 170);
    assert.equal(r.bono, 0);
    assert.equal(r.puntos, 7406);
    assert.equal(r.materiasConCalificacion, 4);
    assert.equal(r.materiasNp, 1);
});

test('sin reprobadas suma el bono', () => {
    const r = delegate.calcular([materia('Probabilidad y estadística', 90), materia('Contabilidad', 80)]);
    assert.equal(r.promedioPonderado, 85.38);       // 1110 / 13
    assert.ok(r.sinReprobadas);
    assert.equal(r.bono, 10000);
    assert.equal(r.puntos, 18538);
});

test('la materia NP no afecta el promedio', () => {
    const sinNp = delegate.calcular([materia('Álgebra superior', 90)]);
    const conNp = delegate.calcular([materia('Álgebra superior', 90), np('Cálculo diferencial')]);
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
    assert.equal(delegate.calcular([materia('Contabilidad', 50, 70.5)]).puntosExtra, 171); // 170.5 -> 171
});

test('redondea medio punto hacia arriba sin error de flotante', () => {
    const r = delegate.calcular([materia('Contabilidad', 84.225)]);
    assert.equal(r.promedioPonderado, 84.23);
    assert.equal(r.puntosPromedio, 8423);           // 8422.5 -> 8423
});

test('una materia NP ignora la calificación y el extraordinario capturados', () => {
    const m = materia('Contabilidad', 70, 80);
    m.np = true;
    delegate.validarMateria(m);
    assert.equal(m.calificacion, null);
    assert.equal(m.extraordinario, null);
});

test('la clave, los créditos y el nombre salen del plan de estudios', () => {
    const m = materia('  calculo diferencial ', 90);
    m.creditos = 99;                                // lo capturado a mano se sobrescribe
    delegate.validarMateria(m);
    assert.equal(m.nombre, 'Cálculo diferencial');
    assert.equal(m.clave, '33523');
    assert.equal(m.creditos, 7);
});

test('rechaza materias que no están en el plan', () => {
    invalido(() => delegate.validarMateria(materia('Física', 90)));
    invalido(() => delegate.validarMateria(materia('  ', 90)));
    invalido(() => delegate.validarMateria(materia(null, 90)));
});

test('rechaza calificaciones inválidas', () => {
    invalido(() => delegate.validarMateria(materia('Contabilidad', null)));
    invalido(() => delegate.validarMateria(materia('Contabilidad', 101)));
    invalido(() => delegate.validarMateria(materia('Contabilidad', -1)));
    invalido(() => delegate.validarMateria(materia('Contabilidad', 50, 120)));
    invalido(() => delegate.validarMateria(materia('Contabilidad', NaN)));
});

test('rechaza listas vacías', () => {
    invalido(() => delegate.calcular(null));
    invalido(() => delegate.calcular([]));
});

test('rechaza materias repetidas', () => {
    const yaCapturada = materia('Contabilidad', 80);
    delegate.validarMateria(yaCapturada);
    invalido(() => delegate.validarMateriaEnLista(materia('contabilidad', 90), [yaCapturada]));
    invalido(() => delegate.calcular([materia('Contabilidad', 80), materia('Contabilidad', 90)]));
});

test('permite editar una materia sin contarla como repetida', () => {
    const editada = materia('Contabilidad', 95);
    delegate.validarMateriaEnLista(editada, []);
    assert.equal(editada.nombre, 'Contabilidad');
});

test('rechaza más del máximo de materias', () => {
    const lista = CatalogoMaterias.listar().slice(0, DelegatePromedios.MAX_MATERIAS + 1).map((p) => materia(p.nombre, 80));
    invalido(() => delegate.calcular(lista));
});
