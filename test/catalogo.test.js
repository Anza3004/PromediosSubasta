import test from 'node:test';
import assert from 'node:assert/strict';
import { CatalogoMaterias } from '../public/js/negocio/delegate/CatalogoMaterias.js';

const suma = (lista) => lista.reduce((t, m) => t + m.creditos, 0);

test('el plan tiene 67 materias: 46 obligatorias y 21 optativas', () => {
    const todas = CatalogoMaterias.listar();
    assert.equal(todas.length, 67);
    assert.equal(todas.filter((m) => !m.optativa).length, 46);
    assert.equal(todas.filter((m) => m.optativa).length, 21);
});

test('créditos obligatorios por etapa: básica 115, disciplinaria 117, terminal 56 (total 288)', () => {
    const ob = CatalogoMaterias.listar().filter((m) => !m.optativa);
    const etapa = (nombre) => suma(ob.filter((m) => m.etapa === nombre));
    assert.equal(etapa('Básica'), 115);
    assert.equal(etapa('Disciplinaria'), 117);
    assert.equal(etapa('Terminal'), 56);
    assert.equal(suma(ob), 288);
});

test('no hay nombres ni claves repetidos', () => {
    const todas = CatalogoMaterias.listar();
    assert.equal(new Set(todas.map((m) => m.nombre)).size, todas.length);
    const claves = todas.map((m) => m.clave).filter((c) => c !== null);
    assert.equal(new Set(claves).size, claves.length);
});

test('busca por nombre sin acentos ni mayúsculas', () => {
    const m = CatalogoMaterias.buscarPorNombre('  CALCULO diferencial ');
    assert.equal(m.nombre, 'Cálculo diferencial');
    assert.equal(m.clave, '33523');
    assert.equal(CatalogoMaterias.buscarPorNombre('Física'), null);
    assert.equal(CatalogoMaterias.buscarPorNombre(null), null);
});

test('filtra por nombre o clave y por semestre', () => {
    assert.ok(CatalogoMaterias.filtrar('programacion').length >= 3);
    assert.equal(CatalogoMaterias.filtrar('44169')[0].nombre, 'Bases de datos');
    assert.equal(CatalogoMaterias.filtrar('').length, 67);
    assert.equal(CatalogoMaterias.porSemestre(1).length, 6);
});

test('Prácticas profesionales no tiene clave', () => {
    assert.equal(CatalogoMaterias.buscarPorNombre('Prácticas profesionales').clave, null);
});
