# Cursor

Esta guia son apuntes en uso de cursor donde se anotan conceptos clave y respuestas a dudas que pueden surgir en torno al funcionamiento de cursor.

Referencia:[https://docs.cursor.com/guides/working-with-context](https://docs.cursor.com/guides/working-with-context)

## Chat de cursor

Para invocar al chat de cursor se puede usar ctrl + l o ctrl + i. Este chat tiene multiples funcionalidades, pero en general se usan 2:

- Agente: en el modo agente es donde uno puede pedir cambios directamente en tu codigo y mediante contexto.
- Chat: este es para hacer preguntas a cursor sin hacer cambios. Esto sigue siendo super potente porque igualmente tiene acceso al contexto, asi que se puede hacer preguntas previas a solicitar o realizar un cambio en el codigo.

### Contexto

El  contexto es la info que le das a cursor. como archivos, reglas, documentación, referencias etc. El contexto tambien incluye todo el contenido de la connersacion actual, como chats y contexto previo.  Normalmente cursor intenta identificar el contexto por si mismo, pero funciona mucho mejor si tu le ayudas indicando donde buscar. Esto son los puntos clave:

- Usar @ para seleccionar carpetas o archivos y referenciarlos al hacer prompts
- @web: para indicar que busque online
- @<Link>: Se puede entregar un link para que lo revise y analice
- @Framework/libreria(usar @docs): se puede etiquetar librerías o documentaciones(Ej: @Angular) para hacer preguntas relacionadas especificas.
- / : se puede usar el / para pedir agregar todos los archivos abiertos/activos a la consulta para que lo revise mejor.

### Agentes

Los agentes son los modelos de ia(LLM) que tiene disponible cursor. En general pueden usar cualquiera que les guste más, siempre y cuando esté disponible en el plan y sin modo max. Cuando seleccionan les pueden aparecer estas cosas:

- context window: Son la cantidad de tokens o datos de contexto que puede procesar este modelo.
- Simbolo de cerebro: eso indica si es un thinking model o no. Esto significa que se va a demorar más, pero va a pensar más la respuesta. Puede ser bueno para casos mas arquitecturales

En general recomiendo elegir modelos balanceando precio y calidad. El plan pro dispone de 20 dolares en gastos en tokens. Cada modelo tiene un precio distinto por token, por lo que mis recomendaciones son:

- Grok code: uso general. Modelo mas barato, que cumple muy bien para todos requisitos generales.
- Composer 1: Uso mas inteligente. Da mejores resultados que grok code, sin ser tan caro.
- Claude 4.5 sonnet: muy caro, pero a la vez potente. Ideal para casos de uso pesados que grok no es capaz de procesar.

![imagen.png](imagen.png)

Referencia para seleccionar agentes: [https://docs.cursor.com/guides/selecting-models](https://docs.cursor.com/guides/selecting-models)

## Modos

Cursor ofrece diferentes modos de edición que se adaptan a tu flujo de trabajo:

- **Modo edición normal**: Edición tradicional de código con todas las funciones IDE estándar
- **Modo agente**: Permite que la IA realice cambios directos en el código basado en instrucciones
- **Modo composición**: Para escritura y edición de texto más creativa
- **Modo revisión**: Para analizar y mejorar código existente

### Inline editing

La edición inline permite modificar código directamente en el contexto donde se encuentra:

- **Edición rápida**: Cambios menores sin abrir archivos completos
- **Sugerencias contextuales**: Recomendaciones basadas en el código circundante
- **Aplicación inmediata**: Los cambios se reflejan al instante
- **Deshacer fácil**: Ctrl+Z funciona normalmente

### Planning

El modo planning ayuda a estructurar tareas complejas antes de implementarlas:

- **Desglose de tareas**: Divide proyectos grandes en pasos manejables
- **Estimación automática**: Sugerencias de tiempo y complejidad
- **Dependencias**: Identifica relaciones entre tareas
- **Seguimiento de progreso**: Marca completado de subtareas

### Hooks

Los hooks son atajos inteligentes que automatizan acciones comunes:

- **Hooks de commit**: Generan mensajes descriptivos automáticamente
- **Hooks de testing**: Ejecutan pruebas relevantes al guardar
- **Hooks de linting**: Corrigen estilo de código automáticamente
- **Hooks personalizados**: Crea tus propios automatismos

### MCP (Model Context Protocol)

MCP permite a Cursor conectarse con herramientas y servicios externos:

- **Integración con APIs**: Conecta con servicios web y bases de datos
- **Herramientas de desarrollo**: Docker, terminales, gestores de paquetes
- **Servicios de comunicación**: Slack, Discord, email
- **Almacenamiento externo**: Bases de datos, sistemas de archivos remotos

## Reglas de cursor.

Las reglas son archivos que cursor usa como referencia al ser llamado como agente, dependiendo de donde y como se definan se pueden usar para que programe y tenga respuestas siguiendo estandares predefinidos.

### Reglas del proyecto

Reglas enfocadas en indicar como debe comportarse a cursor, esto es lo que se conoce como prompt engineering. En el caso de las reglas de proyecto, se guardan en el repositorio y son compartidas por todo el equipo. Estas reglas son bastante exhaustivas y pueden ayudar a que se mantengan estructuras similares al usar cursor y no se descarrile de nuestras buenas practicas. Ejemplo de esto son textos del estilo “Eres un experto en DDD y arquitectura hexagonal, debes programar siguiendo X o Y…”

### .cursor/rules

Este es el nuevo formato para las reglas de cursor, las cuales se guardan en el directorio .cursor/rules en formato yaml con archivos .mdc.

Cada modulo .mdc puede estar enfocado en comportamientos especificos para distintos casos de uso. Esto es, un mdc para como trabajar con archivos de angular, otro para como trabajar con modelos de bases de datos, otro para comportamientos generales en todo el repositorio, etc…

También se puede usar como templates para creación de modulos. Si tienes un patron que repites para crear un tipo de archivos, puedes crear una regla template con ejemplo del formato y luego llamar a la regla para crear uno nuevo.

Conceptos clave:

- Descripción: esta descripción permite a cursor identificar si el archivo es relevante a la consulta que realizaste. Es importante agregarlo cuando agregas el archivo de forma general. Cursor usara la descripcion para saber si agregar la regla al contexto o no, por lo cual es clave que se haga de la mejor manera posible.
- Glob: los globs son el tipo de archivo al que quieres que se adhiera la regla. Por ejemplo, para trabajar con typescript se puede usar */.ts para indicar que la regla solo afecta a archivos typescript.
- rule type: es el tipo de regla que se esta definiendo, existen 4 tipos:
    - Always: aplicar regla siempre
    - Auto-atached: usa  globs y descripcion para identificar si es relevante.
    - Agent requested: usa la descripción para saber si es relevante.
    - Manual: hay que usar @ para invocar la regla.

### Crear una regla

Para crear una regla, se puede:

- usar ctrl+shift+p y seleccionar new cursor rule
- usar / en el chat de cursor para crear una regla basada en contexto de la conversación
- Definirlas manualmente en el ui de settings de cursor (ctrl + shift +j)

### Reglas personales

Las reglas personales van vinculadas a tu propio IDE y persisten entre proyectos(validar, no las he probado). No son tan exhaustivas como las reglas de repositorio, pero son utiles para indicar tipos de respuestas  que te afectan a ti: Responde solo en ingles, no expliques tus respuestas, etc…

## Comandos

Cursor incluye una variedad de comandos para mejorar la productividad:

- **Comandos de edición**: Atajos para manipulación de código avanzada
- **Comandos de navegación**: Saltos rápidos entre archivos y símbolos
- **Comandos de refactorización**: Cambios estructurales asistidos por IA
- **Comandos personalizados**: Crea tus propios comandos con JavaScript

### Codebase indexing

El indexado del codebase permite a Cursor entender mejor tu proyecto:

- **Indexación automática**: Analiza archivos al abrir el proyecto
- **Búsqueda semántica**: Encuentra código por significado, no solo texto
- **Mapa de dependencias**: Visualiza cómo se conectan los módulos
- **Actualización incremental**: Reindexa solo cambios sin reconstruir todo

### Context symbols

Los símbolos de contexto ayudan a proporcionar información relevante a la IA:

- **Símbolos locales**: Variables y funciones en el archivo actual
- **Símbolos globales**: Clases, módulos y exportaciones del proyecto
- **Símbolos relacionados**: Código que interactúa con el actual
- **Jerarquía de símbolos**: Árbol de dependencias y herencias

## Limitaciones

El plan que tenemos está limitado por 20 dolares en tokens

Si se acaban los requests, esto no significa que bajas al plan gratis, sino que pasas a la cola lenta de requests, donde puedes seguir usando modelos de pago, pero con mayor tasa de respuesta. Entre más usas la cola lenta, menor prioridad tienes y más tardará en responder.

Notas relevantes:

- El modo max se cobra por separado, mediante el uso de tokens. No lo utilicen o nos van a quitar el cursor.
- Ante cualquier duda pueden visitar [https://www.cursor.com/dashboard?tab=usage](https://www.cursor.com/dashboard?tab=usage) y [https://www.cursor.com/dashboard?tab=billing](https://www.cursor.com/dashboard?tab=billing) .

## Preguntas frecuentes

No hay preguntas frecuentes, está todo explicado perfectamente. Si llegaste hasta aqui eres automaticamente experto en cursor.

## Proximos pasos

- Incorporar uso de herramientas como MCPs. Los MCP son herramientas que permiten a cursor actuar como agente y utlizar cosas fuera del comportamiento integrado por defecto en el ide. Existen MCP para interactuar con servicios como docker, postgres y hasta slack.
- Investigar sobre Notepads. Los notepads de cursor son similares a las reglas manuales, permiten tener templates o instrucciones para casos  de uso especificos. Se llama a estos archivos cuando se necesita implementar algun tipo de patron estandar. A diferencia de las reglas, estos se guardan locales.
- Composer. Creo que es un feature deprecado incorporado al chat actual.
- Investigar nueva versión Cursor 1.0

[Cursor pasado por chatgpt](https://www.notion.so/Cursor-pasado-por-chatgpt-2102bd08c1ac80fca435ebb0e78eb0bb?pvs=21)