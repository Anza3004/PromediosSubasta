import { PromediosBeanUI } from './vista/ui/PromediosBeanUI.js';

const $ = (id) => document.getElementById(id);
const ui = new PromediosBeanUI(() => dibujar());

const SITUACIONES = {
    ORDINARIO: ['Ordinario', 'sit-ord'],
    EXTRA_APROBADA: ['Aprobada en extraordinario', 'sit-extra'],
    EXTRA_REPROBADA: ['Reprobada en extraordinario', 'sit-np'],
    NP: ['Reprobada, no entra al promedio', 'sit-np'],
};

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
        const situacion = ui.situacionDe(m);
        if (situacion === 'NP') {
            const td = document.createElement('td');
            td.className = 'num';
            const et = document.createElement('span');
            et.className = 'etiqueta-np';
            et.textContent = 'NP';
            td.append(et);
            tr.append(td, celda('—', 'num'));
        } else {
            tr.append(celda(formatoNum(m.calificacion), 'num'), celda(formatoNum(m.extraordinario), 'num'));
        }
        const [texto, clase] = SITUACIONES[situacion];
        tr.append(celda(texto, clase));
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
    dibujarSelector();
    for (const radio of document.querySelectorAll('input[name="modo"]')) {
        radio.checked = radio.value === m.modo;
    }
    $('calif').value = m.calificacion ?? '';
    $('extra').value = m.extraordinario ?? '';
    $('calif').disabled = m.modo !== 'ordinario';
    $('extra').disabled = m.modo !== 'extraordinario';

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
    m.modo = document.querySelector('input[name="modo"]:checked').value;
    // solo cuenta el campo del modo elegido: nunca se usan la ordinaria y el extraordinario a la vez
    m.calificacion = m.modo === 'ordinario' ? leerNumero($('calif')) : null;
    m.extraordinario = m.modo === 'extraordinario' ? leerNumero($('extra')) : null;
}

$('btn-agregar').addEventListener('click', () => ui.nueva());
$('btn-limpiar').addEventListener('click', () => ui.limpiar());
$('btn-calcular').addEventListener('click', () => ui.calcular());
$('btn-cancelar').addEventListener('click', () => ui.cancelar());
$('dialogo').addEventListener('cancel', (e) => { e.preventDefault(); ui.cancelar(); });   // tecla Esc
$('form').addEventListener('submit', (e) => { e.preventDefault(); leerFormulario(); ui.guardar(); });
$('materia').addEventListener('change', () => { leerFormulario(); dibujarDialogo(); });
for (const radio of document.querySelectorAll('input[name="modo"]')) {
    radio.addEventListener('change', () => { leerFormulario(); dibujarDialogo(); });
}

dibujar();
