import { PromediosBeanUI } from './vista/ui/PromediosBeanUI.js';

const $ = (id) => document.getElementById(id);
const ui = new PromediosBeanUI(() => dibujar());

const formatoNum = (n) => (n === null || n === undefined ? '—' : String(n));
const formatoPuntos = (n) => n.toLocaleString('es-MX');

function celda(texto, clase) {
    const td = document.createElement('td');
    td.textContent = texto;
    if (clase) td.className = clase;
    return td;
}

function boton(texto, clase, alClic) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn btn-sec btn-mini ${clase}`;
    b.textContent = texto;
    b.addEventListener('click', alClic);
    return b;
}

function dibujarTabla() {
    const tbody = $('tabla');
    tbody.replaceChildren();
    if (ui.materias.length === 0) {
        const tr = document.createElement('tr');
        const td = celda('Todavía no has agregado materias', 'vacio');
        td.colSpan = 7;
        tr.append(td);
        tbody.append(tr);
        return;
    }
    ui.materias.forEach((m, i) => {
        const tr = document.createElement('tr');
        tr.append(celda(m.clave ?? '—'), celda(m.nombre), celda(m.creditos, 'num'));
        if (m.np) {
            const td = document.createElement('td');
            td.className = 'num';
            const et = document.createElement('span');
            et.className = 'etiqueta-np';
            et.textContent = 'NP';
            td.append(et);
            tr.append(td, celda('—', 'num'), celda('Reprobada, no entra al promedio', 'sit-np'));
        } else {
            const situacion = m.extraordinario !== null ? ['Reprobada con extraordinario', 'sit-extra'] : ['Ordinario', 'sit-ord'];
            tr.append(celda(formatoNum(m.calificacion), 'num'), celda(formatoNum(m.extraordinario), 'num'), celda(situacion[0], situacion[1]));
        }
        const acciones = document.createElement('td');
        acciones.className = 'col-acciones';
        acciones.append(boton('Editar', '', () => ui.editar(i)), ' ', boton('Quitar', '', () => ui.eliminar(i)));
        tr.append(acciones);
        tbody.append(tr);
    });
}

function dibujarResultado() {
    const panel = $('resultado');
    const r = ui.resultado;
    panel.hidden = r === null;
    if (r === null) return;

    const avisos = [];
    if (r.sinReprobadas) avisos.push(['aviso-ok', '¡Sin materias reprobadas! Recibes el bono de 10,000 puntos.']);
    if (r.sinPromedio) avisos.push(['aviso-warn', 'Todas las materias están en NP: no hay promedio que calcular.']);

    const filas = [
        [`Puntos por promedio (${r.promedioPonderado.toFixed(2)} × 100)`, formatoPuntos(r.puntosPromedio)],
        [`Penalización (${r.reprobadas} reprobada${r.reprobadas === 1 ? '' : 's'} × 500)`, `− ${formatoPuntos(r.penalizacion)}`],
        [`Extraordinarios (${r.conExtraordinario})`, `+ ${formatoPuntos(r.puntosExtra)}`],
        ['Bono por no reprobar', `+ ${formatoPuntos(r.bono)}`],
    ];

    panel.replaceChildren();
    const h2 = document.createElement('h2');
    h2.textContent = 'Resultado';
    panel.append(h2);
    for (const [clase, texto] of avisos) {
        const p = document.createElement('p');
        p.className = `aviso ${clase}`;
        p.textContent = texto;
        panel.append(p);
    }

    const resumen = document.createElement('div');
    resumen.className = 'resumen';
    for (const [etiqueta, valor] of [
        ['Promedio ponderado', r.promedioPonderado.toFixed(2)],
        ['Con calificación', r.materiasConCalificacion],
        ['En NP', r.materiasNp],
        ['Reprobadas', r.reprobadas],
    ]) {
        const d = document.createElement('div');
        const s = document.createElement('strong');
        s.textContent = valor;
        d.append(s, etiqueta);
        resumen.append(d);
    }
    panel.append(resumen);

    const tabla = document.createElement('table');
    tabla.className = 'desglose';
    for (const [etiqueta, valor] of filas) {
        const tr = document.createElement('tr');
        tr.append(celda(etiqueta), celda(valor));
        tabla.append(tr);
    }
    const total = document.createElement('tr');
    total.className = 'total';
    total.append(celda('Puntaje total'), celda(formatoPuntos(r.puntos)));
    tabla.append(total);
    panel.append(tabla);
}

function dibujarSelector() {
    const select = $('materia');
    const actual = ui.materiaActual?.nombre ?? '';
    select.replaceChildren();

    const vacia = document.createElement('option');
    vacia.value = '';
    vacia.textContent = '— Elige una materia —';
    select.append(vacia);

    for (const grupo of ui.opcionesMaterias) {
        const og = document.createElement('optgroup');
        og.label = `Semestre ${grupo.semestre}`;
        for (const m of grupo.materias) {
            const o = document.createElement('option');
            o.value = m.nombre;
            o.textContent = `${m.nombre}${m.optativa ? ' (optativa)' : ''}`;
            og.append(o);
        }
        select.append(og);
    }
    select.value = [...select.options].some((o) => o.value === actual) ? actual : '';
}

function dibujarDialogo() {
    const dlg = $('dialogo');
    if (!ui.dialogoAbierto) {
        if (dlg.open) dlg.close();
        return;
    }
    const m = ui.materiaActual;
    $('dialogo-titulo').textContent = ui.indiceEdicion < 0 ? 'Agregar materia' : 'Editar materia';
    $('buscar').value = ui.filtro;
    dibujarSelector();
    $('np').checked = m.np;
    $('calif').value = m.calificacion ?? '';
    $('extra').value = m.extraordinario ?? '';
    $('calif').disabled = m.np;
    $('extra').disabled = m.np;

    const plan = ui.creditosElegidos;
    $('info-materia').textContent = plan
        ? `${plan.clave ? `Clave ${plan.clave} · ` : ''}${plan.creditos} créditos · Semestre ${plan.semestre} · ${plan.etapa}${plan.optativa ? ' · Optativa' : ''}`
        : '';

    const err = $('error-dialogo');
    err.hidden = ui.errorDialogo === null;
    err.textContent = ui.errorDialogo ?? '';
    if (!dlg.open) dlg.showModal();
}

function dibujar() {
    const msg = $('mensaje');
    msg.hidden = ui.mensaje === null;
    msg.textContent = ui.mensaje ?? '';
    dibujarTabla();
    dibujarResultado();
    dibujarDialogo();
}

/** Número del campo, o null si está vacío. NaN si el texto no es válido (el delegate lo rechaza). */
function leerNumero(input) {
    return input.value.trim() === '' ? null : input.valueAsNumber;
}

function leerFormulario() {
    const m = ui.materiaActual;
    m.nombre = $('materia').value || null;
    m.np = $('np').checked;
    m.calificacion = leerNumero($('calif'));
    m.extraordinario = leerNumero($('extra'));
}

$('btn-agregar').addEventListener('click', () => ui.nueva());
$('btn-limpiar').addEventListener('click', () => ui.limpiar());
$('btn-calcular').addEventListener('click', () => ui.calcular());
$('btn-cancelar').addEventListener('click', () => ui.cancelar());
$('dialogo').addEventListener('cancel', (e) => { e.preventDefault(); ui.cancelar(); });   // tecla Esc
$('form').addEventListener('submit', (e) => { e.preventDefault(); leerFormulario(); ui.guardar(); });
$('buscar').addEventListener('input', (e) => { leerFormulario(); ui.filtro = e.target.value; dibujarSelector(); });
$('materia').addEventListener('change', () => { leerFormulario(); dibujarDialogo(); });
$('np').addEventListener('change', () => { leerFormulario(); dibujarDialogo(); });

dibujar();
