import test from 'node:test';
import assert from 'node:assert/strict';
import { PromediosBeanUI } from '../public/js/vista/ui/PromediosBeanUI.js';
import { ServiceFacadeLocator } from '../public/js/negocio/integration/ServiceFacadeLocator.js';

test('el localizador devuelve siempre la misma fachada', () => {
    assert.equal(ServiceFacadeLocator.getInstanceFacadePromedios(), ServiceFacadeLocator.getInstanceFacadePromedios());
});

function capturar(ui, nombre, calificacion, { modo = 'ordinario', extraordinario = null } = {}) {
    ui.nueva();
    ui.materiaActual.nombre = nombre;
    ui.materiaActual.calificacion = calificacion;
    ui.materiaActual.modo = modo;
    ui.materiaActual.extraordinario = extraordinario;
    ui.guardar();
}

test('flujo completo: agregar, editar, eliminar y calcular', () => {
    let cambios = 0;
    const ui = new PromediosBeanUI(() => cambios++);

    capturar(ui, 'Contabilidad', 80);
    capturar(ui, 'Probabilidad y estadística', 90);
    assert.equal(ui.materias.length, 2);
    assert.equal(ui.dialogoAbierto, false);

    ui.calcular();
    assert.equal(ui.resultado.puntos, 18538);

    ui.editar(0);
    ui.materiaActual.calificacion = 100;
    ui.guardar();
    assert.equal(ui.materias[0].calificacion, 100);
    assert.equal(ui.resultado, null);               // al cambiar la lista se invalida el resultado

    ui.eliminar(1);
    assert.equal(ui.materias.length, 1);
    assert.ok(cambios > 0);
});

test('un error de validación se queda en el diálogo y no agrega la materia', () => {
    const ui = new PromediosBeanUI();
    ui.nueva();
    ui.guardar();
    assert.match(ui.errorDialogo, /Elige una materia/);
    assert.equal(ui.materias.length, 0);
    assert.equal(ui.dialogoAbierto, true);
});

test('no permite repetir una materia y el selector excluye las ya agregadas', () => {
    const ui = new PromediosBeanUI();
    capturar(ui, 'Contabilidad', 80);
    ui.nueva();
    const nombres = ui.opcionesMaterias.flatMap((g) => g.materias.map((m) => m.nombre));
    assert.ok(!nombres.includes('Contabilidad'));
    ui.materiaActual.nombre = 'Contabilidad';
    ui.materiaActual.calificacion = 70;
    ui.guardar();
    assert.match(ui.errorDialogo, /ya está en la lista/);
});

test('una ordinaria menor a 60 se queda en el diálogo con un mensaje', () => {
    const ui = new PromediosBeanUI();
    capturar(ui, 'Contabilidad', 59);
    assert.match(ui.errorDialogo, /reprobada/);
    assert.equal(ui.materias.length, 0);
});

test('una materia de extraordinario se guarda sin calificación ordinaria y con su situación', () => {
    const ui = new PromediosBeanUI();
    capturar(ui, 'Contabilidad', 80, { modo: 'extraordinario', extraordinario: 59 });
    assert.equal(ui.materias[0].calificacion, null);
    assert.equal(ui.situacionDe(ui.materias[0]), 'EXTRA_REPROBADA');
    capturar(ui, 'Administración', null, { modo: 'extraordinario', extraordinario: 60 });
    assert.equal(ui.situacionDe(ui.materias[1]), 'EXTRA_APROBADA');
});

test('calcular sin materias muestra un aviso', () => {
    const ui = new PromediosBeanUI();
    ui.calcular();
    assert.match(ui.mensaje, /al menos una materia/);
});
