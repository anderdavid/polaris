import { useEffect, useState } from "react";
import {
  view,
  invoke,
  rovo,
  requestConfluence,
  requestJira,
} from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";
import { LoadingPage } from "./pages/LoadingPage";
import { LinksPage } from "./pages/LInksPage";

import "./app.css";

const KEY = "CD0C";

const context = await view.getContext();
const userAccountId = context.accountId;

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  const [currently, setCurrently] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [diagram, setDiagram] = useState("");
  const [linkConfluence, setLinkConfluence] = useState("confluenceLink");
  const [jiraLink, setJiraLink] = useState("jiralink");

  useEffect(() => {
    console.log("tasks", tasks);
  }, [tasks]);

  const getProjectBoardId = async (projectKey) => {
    const response = await requestJira(
      `/rest/agile/1.0/board?projectKeyOrId=${projectKey}`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (response.ok) {
      const data = await response.json();
      if (data.values && data.values.length > 0) {
        const boardId = data.values[0].id;
        return boardId;
      }
    }
    return null;
  };

  const createJiraProject = async () => {
    const KEY = "CD0C";

    const payload = {
      key: KEY,
      name: title,
      projectTypeKey: "software",
      projectTemplateKey:
        "com.pyxis.greenhopper.jira:gh-simplified-scrum-classic",
      leadAccountId: userAccountId,
      assigneeType: "UNASSIGNED",
      description: "Proyecto Scrum creado mediante Forge App",
    };

    const response = await requestJira("/rest/api/3/project", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 200 || response.status === 201) {
      const projectData = await response.json();
      console.log("Proyecto Jira creado con éxito:", projectData);

      const projectUrl = `/jira/software/c/projects/${projectData.key}/boards`;

      return {
        ...projectData,
        link: projectUrl,
      };
    } else {
      const errorText = await response.text();
      console.error(
        `Error al crear proyecto Jira (${response.status}):`,
        errorText,
      );
      throw new Error(errorText);
    }
  };

  const createConfluenceSpace = async () => {
    const payload = {
      key: KEY,
      name: title,
      type: "global",
      description: {
        plain: {
          value: "Espacio creado mediante Forge App",
          representation: "plain",
        },
      },
    };

    const response = await requestConfluence("/wiki/rest/api/space", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 200 || response.status === 201) {
      const spaceData = await response.json();
      console.log("Espacio creado con éxito:", spaceData);
      return spaceData;
    } else {
      const errorText = await response.text();
      console.error(`Error (${response.status}):`, errorText);
      throw new Error(errorText);
    }
  };

  /**
   * Crea la página del Modelo ER con el bloque Mermaid directamente en el espacio creado.
   * @param {string} spaceId - El ID numérico del espacio devuelto al crear el espacio
   * @param {string} projectKey - Clave del proyecto (ej: "CD0C")
   * @param {string} mermaidDiagramText - Código del diagrama Mermaid
   */

  async function createErDiagramPage(spaceId, projectKey, mermaidDiagramText) {
    const pageTitle = `Modelo Entidad-Relación - ${projectKey}`;

    // Definición del contenido en formato ADF (Atlassian Document Format)
    // Utiliza un codeBlock con lenguaje "mermaid" que Confluence renderiza nativamente
    const adfBody = {
      version: 1,
      type: "doc",
      content: [
        {
          type: "codeBlock",
          attrs: { language: "mermaid" },
          content: [
            {
              type: "text",
              text: mermaidDiagramText,
            },
          ],
        },
      ],
    };

    const payload = {
      spaceId: spaceId,
      status: "current",
      title: pageTitle,
      body: {
        representation: "atlas_doc_format",
        value: JSON.stringify(adfBody),
      },
    };

    const response = await api
      .asApp()
      .requestConfluence(route`/wiki/api/v2/pages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Error creando la página en Confluence: ${errorData}`);
    }

    const pageData = await response.json();
    return pageData; // Contiene pageData._links.base + pageData._links.webui para redirigir
  }

  const createTasksAndDiagram = async (tasks = [], diagram = "") => {
    const projectKey = KEY;
    // const confluenceSpaceKey = KEY;
    const projectName = `${title.replace("", "_")}`;

    console.log("task", tasks);

    const cleanTasks = tasks
      .map((item) => {
        return `${item.task} (${item.role})`;
      })
      .map((t) => String(t).trim().replace(/\s+/g, " "))
      .filter(Boolean);

    //console.log("cleanTasks", cleanTasks);

    const taskList = cleanTasks
      .map((t, i) => {
        return `${i + 1}. ${t}`;
      })
      .join("\n");
    //console.log("taskList", taskList);

    /*    const prompt = [
      `Actúa como el orquestador de aprovisionamiento del proyecto y ejecuta estas acciones:`,
      ``,
      `1. CONFIGURACIÓN DEL PROYECTO Y TAREAS EN JIRA:`,
      `- Asegúrate de que el proyecto con clave "${projectKey}" (${projectName}) esté configurado como proyecto de software tipo SCRUM (con su Scrum Board y Backlog habilitados).`,
      `- Crea ${cleanTasks.length} tareas (tipo "Task" o "Historia") en el Backlog del proyecto "${projectKey}".`,
      `- Usa el texto de cada línea como resumen (summary).`,
      `- El texto entre paréntesis indica el área (devops, backend, frontend, ui/ux) ponlo como label`,
      `Lista de tareas para el Backlog:`,
      taskList,
      ``,
      `2. MODELO ENTIDAD-RELACIÓN EN CONFLUENCE:`,
      `- En el espacio "${confluenceSpaceKey}", crea una página titulada "Modelo Entidad-Relación - ${projectKey}".`,
      `- Inserta y renderiza el siguiente diagrama (en formato PlantUML / Mermaid):`,
      ``,
      diagram,
      ``,
      `Por favor, confirma una vez creado el proyecto Scrum con sus tareas y publicada la página en Confluence.`,
    ].join("\n"); */

    const prompt = [
      `Ejecuta inmediatamente las siguientes acciones de aprovisionamiento en Jira y Confluence:`,
      ``,
      `1. CONFIGURACIÓN Y TAREAS EN JIRA:`,
      `- Proyecto: "${projectKey}" (${projectName}).`,
      `- Asegúrate de que el proyecto sea tipo SCRUM con Backlog activo.`,
      `- Crea ${cleanTasks.length} tareas (tipo "Task" o "Historia") en el Backlog de "${projectKey}".`,
      `- Usa cada línea como resumen (summary) y el texto entre paréntesis como label:`,
      taskList,
      ``,
      `2. PÁGINA EN CONFLUENCE:`,
      `- Proyecto: "${projectKey}" (${projectName}).`,
      `- Usa la herramienta de creación de páginas de Confluence para crear una página en el espacio con clave "${projectKey}".`,
      `- Título exacto de la página: "Modelo Entidad-Relación - ${projectKey}".`,
      `- Contenido de la página: Inserta EXCLUSIVAMENTE el siguiente diagrama utilizando un bloque de macro Mermaid (\`\`\`mermaid) para que Confluence lo renderice como esquema visual:`,
      ``,
      `\`\`\`mermaid`,
      diagram,
      `\`\`\``,
      ``,
      `- No incluyas tablas de requerimientos, resúmenes ni listas de tareas en esta página de Confluence. Solo el diagrama.`,
      ``,
      `Confirma la creación de las tareas en Jira y genera la página en Confluence.`,
    ].join("\n");

    console.log("prompt", prompt);
    await rovo.open({
      type: "forge",
      agentName: "task create",
      agentKey: "task create",
      prompt,
    });
  };

  const analizePdf = async (textoPdf) => {
    if (textoPdf === null || textoPdf === "") {
      console.error("no se pudo leer texto");
      alert("no se pudo leer texto");
      return;
    }

    try {
      const prompt = [
        `Analiza el texto de ${textoPdf} construye un array de lista de tareas llamado myTasks`,
        "identifica tareas de devops, frontend y backend pon ([rol por ejemplo backend]) al final de cada tarea",
        "ten en cuenta el stack de la empresa docker, nest, postgresql, react",
        "",
      ].join("\n");

      const rovoResponse = await rovo.open({
        type: "forge",
        agentName: "pdf analizer",
        agentKey: "pdf-analizer",
        prompt,
      });
      console.log("rovoResponse", rovoResponse);
    } catch (error) {
      console.error("Error abriendo el agente Rovo");
    }
  };

  const createProjects = async () => {
    try {
      setCurrently(4);
      const reponseCretateConfluence = await createConfluenceSpace();

      if (reponseCretateConfluence._links) {
        const spaceFullUrl = `${reponseCretateConfluence._links.base}${reponseCretateConfluence._links.webui}`;
        setLinkConfluence(spaceFullUrl);
      }
      const responseCreateJira = await createJiraProject();
      console.log("responseCreateJira", responseCreateJira);
      const boardId = await getProjectBoardId(KEY);
      console.log("boardId", boardId);
      if (responseCreateJira && boardId) {
        const jiraFullUrl = `https://one-atlas-ejun.atlassian.net/jira/software/c/projects/${responseCreateJira.key}/boards/${boardId}/backlog`;
        setJiraLink(jiraFullUrl);
      }
      await createTasksAndDiagram(tasks, diagram);
      setCurrently(5);
    } catch (error) {
      alert(error);
      console.log("error", error);
    }
  };

  const handleError = (error) => {
    const mError = error ? error : "Error desconocido";
    alert(`No se pudo analizar pdf ${mError}`);
    setCurrently(1);
  };

  const homeHandleClick = async (title, texto) => {
    setTitle(title);
    setCurrently(2);

    try {
      console.log("agentResponse", "loading...");
      const response = await invoke("generateProjectTasks", texto);
      console.log("agentResponse", "response: " + JSON.stringify(response));

      if (response.error) {
        handleError(response.error);
        return;
      }
      if (!response.success) {
        handleError(response.error || "Ocurrió un error inesperado");
        return;
      }

      if (!response.tasks?.length) {
        handleError("No se pudieron generar tareas");
        return;
      }
      setTasks(response.tasks);
      setDiagram(response.diagram);
      setCurrently(3);
    } catch (error) {
      handleError(error);
      console.log("agentResponse", "error: " + error);
    }
  };

  const loadingHandleClick = () => {
    setCurrently(3);
  };

  return (
    <>
      <Background>
        <HomePage currently={currently} onUpload={homeHandleClick} />
        <LoadingPage
          currently={currently}
          index={2}
          msg={"Analyzing requirements..."}
          onClick={loadingHandleClick}
        />
        <ListTaskPage
          currently={currently}
          listTasks={tasks}
          createProject={createProjects}
        />
        <LoadingPage
          index={4}
          currently={currently}
          msg={"Building project..."}
        />
        <LinksPage
          index={5}
          currently={currently}
          linkConfluence={linkConfluence}
          jiraLink={jiraLink}
        />
      </Background>
    </>
  );
};

export default App;
