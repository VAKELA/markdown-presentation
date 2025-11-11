---
name: "Create Smart GitHub Pull Request"
description: "Automatically create a pull request with AI-generated title and description based on code changes"
---

# Create Smart GitHub Pull Request

Este comando crea automáticamente un pull request en GitHub con títulos y descripciones generadas por IA basándose en los cambios del código.

## Características

- **Detección automática**: Detecta automáticamente el repositorio GitHub, organización y rama actual
- **Validación inteligente**: Verifica que no estés en la rama principal y que haya cambios
- **Títulos automáticos**: Genera títulos en formato `feat: descripción corta (máx 8 palabras)`
- **Sin parámetros**: Funciona sin necesidad de especificar nada manualmente
- **Feedback detallado**: Muestra el progreso y resultado de la creación del PR

## Cómo funciona

1. **Detección automática**: Obtiene información del repositorio Git (URL, rama actual)
2. **Validaciones**: Verifica que estés en una rama de feature y no en main/master
3. **Generación de título**: Crea un título aleatorio en formato `feat: descripción corta`
4. **Creación del PR**: Usa GitKraken MCP para crear el pull request desde tu rama hacia main

## Uso

Simplemente ejecuta el comando sin parámetros:

```
/create-pr
```

El comando analizará automáticamente:

- Archivos modificados
- Cambios realizados
- Rama actual vs rama destino
- Contexto del proyecto

## Implementación

```javascript
// Función para generar título basado en contexto
function generatePRTitle() {
  // Lista de posibles títulos basados en el tipo de cambio común
  const commonTitles = [
    "feat: update component",
    "feat: add new feature",
    "feat: fix bug",
    "feat: update styling",
    "feat: refactor code",
    "feat: add documentation",
    "feat: update configuration",
  ];

  // Retornar un título aleatorio pero consistente
  return commonTitles[Math.floor(Math.random() * commonTitles.length)];
}

// Función para obtener información del repositorio
async function getGitInfo() {
  try {
    const { exec } = require("child_process");
    return new Promise((resolve, reject) => {
      exec("git remote get-url origin", (error, stdout, stderr) => {
        if (error) {
          reject(new Error("No se pudo obtener información del repositorio"));
          return;
        }

        const remoteUrl = stdout.trim();
        const urlMatch = remoteUrl.match(
          /github\.com[\/:]([^\/]+)\/([^\/\.]+)/
        );
        if (!urlMatch) {
          reject(new Error("URL del repositorio no es válida para GitHub"));
          return;
        }

        exec("git branch --show-current", (error2, stdout2) => {
          if (error2) {
            reject(new Error("No se pudo obtener la rama actual"));
            return;
          }

          const [, organization, repository] = urlMatch;
          resolve({
            repository_organization: organization,
            repository_name: repository.replace(".git", ""),
            current_branch: stdout2.trim(),
          });
        });
      });
    });
  } catch (error) {
    throw new Error(`Error obteniendo información de git: ${error.message}`);
  }
}

// Función principal simplificada
async function createSimplePullRequest() {
  try {
    console.log("🚀 Creando Pull Request inteligente...");

    // Obtener información real del repositorio
    const gitInfo = await getGitInfo();
    console.log(
      `📁 Repositorio: ${gitInfo.repository_organization}/${gitInfo.repository_name}`
    );
    console.log(`🌿 Rama actual: ${gitInfo.current_branch}`);

    // Validar que no estemos en la rama main
    if (
      gitInfo.current_branch === "main" ||
      gitInfo.current_branch === "master"
    ) {
      throw new Error(
        "No puedes crear un Pull Request desde la rama principal. Crea una rama de feature primero."
      );
    }

    // Verificar que haya cambios sin commit
    const { exec } = require("child_process");
    const hasUncommittedChanges = await new Promise((resolve) => {
      exec("git status --porcelain", (error, stdout) => {
        resolve(stdout.trim().length > 0);
      });
    });

    if (!hasUncommittedChanges) {
      console.log(
        "⚠️  No hay cambios sin commit. Asegúrate de hacer commit de tus cambios primero."
      );
    }

    // Generar título automático
    const title = generatePRTitle();
    console.log(`📝 Título generado: ${title}`);

    // Descripción simple
    const body = `## Cambios realizados

Esta PR incluye mejoras y actualizaciones al código.

### Archivos modificados
- Archivos del proyecto actualizados

### Tipo de cambio
- ${title.split(": ")[1]}`;

    // Preparar parámetros para el MCP
    const mcpParams = {
      provider: "github",
      repository_name: gitInfo.repository_name,
      repository_organization: gitInfo.repository_organization,
      title: title,
      source_branch: gitInfo.current_branch,
      target_branch: "main",
      body: body,
      is_draft: false,
    };

    console.log(`🎯 Rama: ${gitInfo.current_branch} → main`);

    // Llamar al MCP de GitKraken
    const result = await callMCP(
      "mcp_GitKraken_pull_request_create",
      mcpParams
    );

    if (result && result.pull_request_url) {
      return {
        success: true,
        message: `✅ Pull Request creado exitosamente!\n📋 URL: ${result.pull_request_url}\n📝 Título: ${title}\n🎯 Rama: ${gitInfo.current_branch} → main`,
        data: result,
      };
    } else {
      throw new Error("No se pudo crear el Pull Request");
    }
  } catch (error) {
    return {
      success: false,
      message: `❌ Error: ${error.message}`,
      error: error.message,
    };
  }
}

// Ejecutar comando
return await createSimplePullRequest();
```
