# Microplan Vacunación 2.0

**Sistema en producción para coordinar campañas de vacunación en Colombia**

[Demo interactiva](https://danielcamiloamaya.github.io/microplan-vaccination-portfolio/) · [English](README.md) · [Arquitectura](docs/architecture.md) · [Decisiones de ingeniería](docs/engineering-challenges.md)

![Recreación del tablero de Microplan con indicadores y tendencias de una campaña ficticia](assets/screenshots/campaign-overview.png)

## Descripción del proyecto

Microplan Vacunación 2.0 reúne la planeación, el registro en campo, los soportes y la revisión de supervisores en un flujo común. Este portafolio describe la aplicación en producción. La demostración en español recrea pantallas y flujos seleccionados con datos ficticios.

## Problema

Los equipos de vacunación trabajan en distintos sitios y con conectividad desigual. La coordinación necesita conciliar la programación con los resultados diarios, sus soportes y las decisiones de supervisión. Cuando circulan varias copias de un Excel, resulta difícil resolver duplicidades, identificar el registro vigente o distinguir entre un soporte pendiente y una meta sin cumplir.

## Solución propuesta

Cada jornada se asocia con una fecha, un equipo y un sitio. El personal autorizado registra los resultados o importa un Excel y vincula los soportes a la jornada o al seguimiento correspondiente. Los supervisores revisan dentro de su alcance. Las vistas consolidadas y los reportes muestran el avance y los pendientes a partir de esos registros.

## Estado de producción

La aplicación web adaptable y su backend están en producción. Se han distribuido APK firmadas de Android y se han realizado pruebas en dispositivos físicos. El proyecto incluye preparación para iOS y exportación del código JavaScript. La ejecución nativa y la distribución pública de iOS quedan fuera del alcance verificado. Las pruebas de rendimiento se hicieron con cargas aisladas. Esos resultados no acreditan capacidad ni disponibilidad de producción.

## Funcionalidades principales

| Flujo | Funcionalidad implementada |
| --- | --- |
| Planeación | Programar equipos, fechas y sitios. Seguir jornadas con meta numérica y jornadas de barrido con revisión propia. |
| Registro diario | Registrar dosis y resultados de no vacunación por separado y contrastarlos con lo programado. |
| Importación masiva | Previsualizar archivos, resolver errores o conflictos por fila y confirmar el lote validado. |
| Soportes y revisión | Adjuntar evidencias, conservar el historial y registrar observaciones de supervisión. |
| Seguimiento | Gestionar rondas posvacunación de adultos mayores elegibles, con soportes por visita. |
| Reportes | Consolidar resultados por equipo y territorio y generar actas PDF y exportaciones a hojas de cálculo. |

## Tecnologías

| Capa | Tecnologías |
| --- | --- |
| Web | TypeScript, React, Next.js |
| Móvil | React Native, Expo, SQLite con SQLCipher |
| Backend y datos | Node.js, Fastify, PostgreSQL, Supabase Auth y almacenamiento de objetos |
| Documentos y mensajería | ExcelJS, jsPDF, correo transaccional mediante Resend |
| Entrega y verificación | Vercel para la web, pruebas con Node y Playwright |

## Arquitectura general

Los clientes web y móvil usan una API que valida operaciones y controla el acceso. PostgreSQL conserva el registro operativo, el servicio de identidad autentica y el almacenamiento de objetos guarda los soportes. Los módulos de dominio en TypeScript comparten reglas y cálculos. [Diagrama y responsabilidades](docs/architecture.md)

## Arquitectura offline-first y sincronización

En Android, los flujos habilitados guardan registros y archivos de forma cifrada si se pierde la conexión. La cola conserva el identificador de cada operación al reintentar. Los archivos requeridos se procesan antes del registro que depende de ellos. La interfaz muestra qué sigue pendiente, qué se confirmó y qué requiere revisión. [Secuencia de sincronización](docs/system-design.md#offline-first-synchronization)

## Principios de ingeniería de software

El sistema aísla las reglas de dominio de la interfaz, valida las operaciones en el servidor, registra cambios de forma transaccional y contempla los reintentos. Hay pruebas de dominio, API, base de datos y recorridos web. La verificación móvil incluye escenarios concretos en dispositivos físicos, emuladores y pruebas de reconexión. [Evidencia técnica](docs/technical-overview.md)

## Seguridad y privacidad

La aplicación utiliza activación de cuenta, autenticación multifactor para perfiles administrativos y permisos por rol y asignación. Las políticas de base de datos añaden una capa de control. Los flujos móviles habilitados usan almacenamiento local cifrado y los soportes se guardan mediante un servicio administrado. [Resumen de seguridad](docs/security-overview.md)

## Desafíos y decisiones técnicas

- **Interrupciones en campo.** Conservar el trabajo local, ordenar archivos y registros dependientes, y mantener el identificador de la operación al reintentar.
- **Planillas ambiguas.** Ubicar cada conflicto antes de confirmar y pedir una selección cuando hay varias jornadas posibles.
- **Avance auditable.** Distinguir dosis, otros resultados y revisión administrativa. Consolidar para un período explícito.
- **Interpretación del rendimiento.** Diferenciar las cargas sintéticas, el volumen lógico de soportes y los tiempos medidos en dispositivos. [Decisiones y compromisos](docs/engineering-challenges.md)

## Interfaz y experiencia de usuario

La web se adapta a escritorio y móvil. Los equipos consultan su programación y el estado de guardado. Los supervisores filtran los equipos autorizados y acceden a las evidencias. La demo recrea la navegación y el diseño de la aplicación real. Permite abrir una jornada, revisar un cargue de ejemplo, explorar rondas de seguimiento y simular la pérdida y recuperación de conexión. Se ejecuta en el navegador y cubre flujos seleccionados. El sistema en producción incorpora autenticación, persistencia, almacenamiento de evidencias y módulos adicionales. [Recorrido de la demo](demo/README.md)

## Pertinencia académica y de investigación

El proyecto permite estudiar ingeniería de software y de sistemas, sistemas distribuidos, bases de datos, computación móvil, seguridad, transformación digital y sistemas de información en salud. Algunas preguntas de investigación son cómo afecta la conectividad a la completitud de los datos, si la revisión previa agiliza la corrección y cómo medir la trazabilidad en operaciones distribuidas.

## Mejoras futuras

Se plantea validar iOS nativo, repetir pruebas de cargas concurrentes de archivos y conexiones degradadas y hacer estudios de usabilidad con datos sintéticos. La instrumentación futura podría medir el tiempo de sincronización, las correcciones y la finalización de recorridos.

## Autor

**Daniel Camilo Amaya Rodríguez** es ingeniero electrónico, magíster en Gestión Industrial, estudiante de Ingeniería de Sistemas y desarrollador de software independiente. Sus intereses incluyen inteligencia artificial, ingeniería de software, sistemas distribuidos, internet de las cosas, ciencia de datos y optimización de procesos industriales. [GitHub](https://github.com/DanielCamiloAmaya)

## Confidencialidad y disponibilidad del código

El código de producción es propietario y se mantiene en un repositorio privado. Este portafolio independiente contiene documentación original, diagramas conceptuales y una demostración con datos sintéticos. [Divulgación y reporte](SECURITY.md)
