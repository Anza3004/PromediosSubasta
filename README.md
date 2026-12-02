# Promedios · Subasta UABC

Calculadora del puntaje para la subasta de materias (Licenciatura en Sistemas Computacionales, FIM UABC).
Es un sitio estático en JavaScript (módulos ES, sin dependencias ni paso de compilación), listo para Vercel.
Es la versión web de la app Java en capas (JSF + PrimeFaces): conserva la misma arquitectura y las mismas reglas.

## Reglas del puntaje

- Las materias se eligen del plan de estudios (67 materias); la clave y los créditos salen del catálogo.
- Cada materia es **ordinaria**, de **extraordinario** o **NP** (reprobada sin extraordinario). Nunca se usan las dos calificaciones a la vez.
- La calificación mínima aprobatoria es **60**. Una ordinaria menor a 60 se rechaza (hay que marcarla NP o capturar el extraordinario). En extraordinario, 60 o más es "Aprobada en extraordinario" y menos de 60 es "Reprobada en extraordinario".
- **Promedio ponderado** por créditos con la calificación de cada materia: la ordinaria o, si presentó extraordinario, la del extraordinario (también si salió menor a 60). Las **NP** no entran.
- **Puntaje** = round(promedio × 100) − reprobadas × 500 + Σ (100 + calificación de cada extraordinario).
- **Reprobadas** = materias en NP + materias de extraordinario.
- **+10,000** si no hay reprobadas.

## Arquitectura en capas

| Capa | Carpeta (`public/js/`) | Contenido |
|------|------------------------|-----------|
| Entidad | `entidad/` | `Materia`, `MateriaPlan` |
| Negocio · Delegate | `negocio/delegate/` | `DelegatePromedios` (reglas), `CatalogoMaterias`, `ResultadoSubasta`, `ErrorValidacion` |
| Negocio · Facade | `negocio/facade/` | `FacadePromedios` |
| Integración | `negocio/integration/` | `ServiceFacadeLocator` (singleton perezoso) |
| Vista · Helper | `vista/helper/` | `PromediosHelper` |
| Vista · UI | `vista/ui/` | `PromediosBeanUI` (estado y acciones) |
| Página | `main.js`, `index.html`, `css/` | Dibujado en el DOM |

La vista solo habla con la fachada; el delegate no sabe nada del DOM. Los cálculos usan enteros (`BigInt`)
para que el redondeo de medio punto sea exacto.

## Pruebas

Requiere Node 20 o superior.

```
npm test
```

## Probarlo en local

```
npx serve public
```

## Deploy en Vercel

1. Sube el repo a GitHub.
2. En Vercel: **Add New → Project** e importa el repo.
3. Deja **Application Preset: Other**, **Root Directory: `./`** y sin comandos de build (el `vercel.json` ya indica `public` como carpeta de salida).
4. **Deploy**.
