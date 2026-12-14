import { useEffect, useState } from "react";
import { view, invoke, rovo } from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";
import { LoadingPage } from "./pages/LoadingPage";

import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  const [currently, setCurrently] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [diagram, setDiagram] = useState("");

  useEffect(() => {
    console.log("tasks", tasks);
  }, [tasks]);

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

  const createTasksAndDiagramWithRovo = async ({
    tasks = [],
    diagram = "",
  }) => {
    console.log("createTasksAndDiagramWithRovo");
    const projectKey = `${title.replace("", "_")}`;
    const confluenceSpaceKey = `${title.replace("", "_")}`;

    const cleanTasks = tasks
      .map((t) => String(t).trim().replace(/\s+/g, " "))
      .filter(Boolean);

    if (cleanTasks.length === 0 && !diagram) return;

    const taskList = cleanTasks.map((t, i) => `${i + 1}. ${t}`).join("\n");

    const prompt = [
      `Actúa como el orquestador de aprovisionamiento del proyecto y ejecuta estas acciones:`,
      ``,
      `1. CONFIGURACIÓN DEL PROYECTO Y TAREAS EN JIRA:`,
      `- Asegúrate de que el proyecto con clave "${projectKey}" (${projectName}) esté configurado como proyecto de software tipo SCRUM (con su Scrum Board y Backlog habilitados).`,
      `- Crea ${cleanTasks.length} tareas (tipo "Task" o "Historia") en el Backlog del proyecto "${projectKey}".`,
      `- Usa el texto de cada línea como resumen (summary).`,
      `- Asigna el valor indicado en el campo "role" de cada tarea (${validTasks
        .map((t) => t.role)
        .filter(Boolean)
        .join(", ")}) como etiqueta (label) de la tarea en Jira.`,
      ``,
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
    ].join("\n");

    const prompt1 = "saludame";

    try {
      await rovo.open({
        agentKey: "creador-tareas",
        prompt: prompt1,
        query: prompt1,
      });
    } catch (err) {
      console.error("Error abriendo el agente Rovo:", err);
    }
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
          createProject={() => {
            createTasksAndDiagramWithRovo(tasks, diagram);
          }}
        />
        <LoadingPage
          index={4}
          currently={currently}
          msg={"Building project..."}
          onClick={loadingHandleClick}
        />
      </Background>
    </>
  );
};

export default App;
