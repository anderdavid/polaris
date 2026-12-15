import { useEffect, useState } from "react";
import { view, invoke, rovo, requestConfluence } from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";
import { LoadingPage } from "./pages/LoadingPage";

import "./app.css";

const KEY = "CD0C";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  const [currently, setCurrently] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [diagram, setDiagram] = useState("");
  const [linkConfluence, setLinkConfluence] = useState("");

  useEffect(() => {
    console.log("tasks", tasks);
  }, [tasks]);

  const createConfluenceSpace = async () => {
    const payload = {
      key: KEY,
      name: "Plataforma de Servicios Técnicos",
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

  const createTasksAndDiagram = async (tasks = [], diagram = "") => {
    const projectKey = KEY;
    const confluenceSpaceKey = KEY;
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

    const prompt = [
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
    ].join("\n");

    console.log("prompt", prompt);
    /*  await rovo.open({
      type: "forge",
      agentName: "task create",
      agentKey: "task create",
      prompt,
    }); */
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
        <p style={{ color: "white" }}>{linkConfluence}</p>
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
          createProject={async () => {
            //createTasksAndDiagram(tasks, diagram);
            try {
              setCurrently(4);
              const reponseCretateConfluence = await createConfluenceSpace();
              if (reponseCretateConfluence._links) {
                setLinkConfluence(reponseCretateConfluence._links.self);
              }
              setCurrently(5);
            } catch (error) {
              alert(error);
              console.log("error", error);
            }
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
