# Promedios Subasta UABC (versión Java)

Reescritura en Java de `Promedios V1.3.c`, con la misma arquitectura en capas de PuestoMariaIsabel
(Maven multimódulo, JSF + PrimeFaces, Java 21), **sin capa de persistencia** porque el programa solo calcula.

## Capas

| Módulo    | Paquete                | Qué contiene                                                                 |
|-----------|------------------------|------------------------------------------------------------------------------|
| `entidad` | `subasta.uabc.entity`  | `Materia` (lo que se captura), `MateriaPlan` (una materia del plan de estudios) |
| `negocio` | `subasta.uabc.delegate`| `DelegatePromedios` (reglas y validaciones), `CatalogoMaterias`, `ResultadoSubasta` |
|           | `subasta.uabc.facade`  | `FacadePromedios`                                                            |
|           | `subasta.uabc.integration` | `ServiceFacadeLocator`                                                   |
| `vista`   | `helper`, `ui`         | `PromediosHelper`, `PromediosBeanUI` (`#{promediosUI}`) y `promedios.xhtml`   |

Flujo: `promedios.xhtml` → `PromediosBeanUI` → `PromediosHelper` → `ServiceFacadeLocator` → `FacadePromedios` → `DelegatePromedios`.

## Catálogo de materias

Las materias no se escriben a mano: se eligen del plan de estudios de Sistemas Computacionales (FIM UABC),
transcrito del mapa curricular en `CatalogoMaterias` (46 obligatorias y 21 optativas). La clave y los créditos salen
del catálogo, y no se puede agregar dos veces la misma materia. La lista desplegable agrupa por semestre y se puede
filtrar escribiendo el nombre o la clave (sin importar acentos).

Si el plan cambia, solo hay que editar `CatalogoMaterias`. `CatalogoMateriasTest` comprueba que los créditos
obligatorios coincidan con la tabla del mapa (115 básica, 117 disciplinaria, 46 + 10 de prácticas terminal = 288).

## Reglas del puntaje

- Promedio ponderado por créditos **solo con las materias que tienen calificación** (las NP no cuentan).
- Reprobadas = materias en NP + materias que presentaron extraordinario.
- Puntaje = (promedio × 100) − (reprobadas × 500) + Σ(100 + calificación de cada extraordinario).
- Sin reprobadas: +10000.
- Los decimales del extraordinario se conservan y el total se redondea al final.

## Compilar y correr

```
mvn clean package          # compila los 3 módulos y corre las pruebas de negocio
```

El `.war` queda en `vista/target/promedios.war`. Despliégalo en Tomcat 10.1 (igual que el puesto) o córrelo desde
IntelliJ. La página principal es `promedios.xhtml`.

Pruebas de la lógica: `negocio/src/test/java/subasta/uabc/delegate/DelegatePromediosTest.java`
(incluye el mismo caso de 5 materias que se probó en la versión en C: 7593 puntos).
