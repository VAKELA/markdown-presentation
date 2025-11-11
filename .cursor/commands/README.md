# Comandos de Cursor

Esta carpeta contiene comandos personalizados de Cursor para automatizar tareas comunes de desarrollo.

## Comandos Disponibles

### 🚀 Create Smart GitHub Pull Request (`create-pull-request.md`)

Crea automáticamente un pull request en GitHub con títulos y descripciones generados por IA basándose en los cambios del código.

#### Características principales:

- **Detección automática**: Detecta automáticamente el repositorio GitHub, organización y rama actual
- **Validación inteligente**: Verifica que no estés en la rama principal y que haya cambios
- **Títulos automáticos**: Genera títulos en formato `feat: descripción corta (máx 8 palabras)`
- **Sin parámetros**: Funciona sin necesidad de especificar nada manualmente
- **Feedback detallado**: Muestra el progreso y resultado de la creación del PR

#### Uso simple:

```bash
/create-pr
```

El comando automáticamente:

- Detecta tu repositorio GitHub y rama actual
- Valida que estés en una rama de feature
- Genera un título en formato `feat: descripción`
- Crea el pull request desde tu rama hacia `main`
- Usa GitKraken MCP para la creación

#### Ejemplo de salida:

```
🚀 Creando Pull Request inteligente...
📁 Repositorio: VAKELA/markdown-presentation
🌿 Rama actual: feature/new-feature
📝 Título generado: feat: update component
🎯 Rama: feature/new-feature → main
✅ Pull Request creado exitosamente!
📋 URL: https://github.com/VAKELA/markdown-presentation/pull/123
📝 Título: feat: update component
🎯 Rama: feature/new-feature → main
```

## Cómo crear nuevos comandos

Los comandos de Cursor se definen usando archivos `.md` (Markdown) con la siguiente estructura:

````markdown
---
name: "Nombre del Comando"
description: "Descripción del comando"
---

# Título del Comando

Descripción detallada...

## Implementación

```javascript
// Código JavaScript del comando
async function myCommand() {
  // Lógica del comando
  return { success: true, message: "Comando ejecutado" };
}

return await myCommand();
```
````

```

## Requisitos

- Los comandos deben estar en archivos `.md`
- Deben incluir el frontmatter YAML con metadatos
- El código JavaScript debe estar en bloques de código marcados
- Los comandos pueden usar MCPs disponibles en el entorno

## MCPs utilizados

Este proyecto utiliza los siguientes MCPs:
- **GitKraken**: Para operaciones Git y gestión de pull requests
- **Otros MCPs**: Según se vayan agregando

---

*Para más información sobre comandos de Cursor, consulta la documentación oficial.*
```
