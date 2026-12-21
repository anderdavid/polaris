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

const BASE_KEY = "CD0C";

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
  const [infraDiagram, setInfraDiagram] = useState("");
  const [pmiDiagram, setPmiDiagram] = useState("");
  const [stateDiagram, setStateDiagram] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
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

  const createJiraProject = async (mKey) => {
    const payload = {
      key: mKey,
      name: `${title} ${mKey}`,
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

  const createConfluenceSpace = async (mKey) => {
    const payload = {
      key: mKey,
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

  const createTasksAndDiagram = async (
    tasks = [],
    projectKey,
    diagram = "",
  ) => {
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

    const prompt = [
      `Immediately execute the following provisioning actions in Jira:`,
      ``,
      `1. JIRA CONFIGURATION AND TASKS:`,
      `- Project: "${projectKey}" (${projectName}).`,
      `- Ensure the project is a SCRUM type with an active Backlog.`,
      `- Create ${cleanTasks.length} work items in the Backlog of "${projectKey}".`,
      ``,
      `RULES FOR CREATING EACH ITEM:`,
      `- Issue Type: Default to "Task". If a line starts with a specific type in brackets (e.g. "[Spike]", "[Bug]", "[Story]"), use that issue type if available in the project; otherwise, fallback to "Task" and add it as a label (e.g., label "spike").`,
      `- Summary: Use the line text for the Summary, ensuring the role/category in parentheses appears EXACTLY ONCE at the end. If the input contains repeated parentheses (e.g., "... (backend) (backend)"), normalize it to a single occurrence: "... (backend)".`,
      `- Labels: Extract the category from the final parentheses (e.g. "frontend", "backend", "devops") and assign it as a Jira label in lowercase.`,
      ``,
      `TASK LIST:`,
      taskList,
      ``,
      `Confirm the creation of all items in Jira with their respective keys and types.`,
    ].join("\n");

    console.log("prompt", prompt);
    await rovo.open({
      type: "forge",
      agentName: "task create",
      agentKey: "task create",
      prompt,
    });
  };

  const createProjects = async (tasks) => {
    try {
      setCurrently(4);
      const KEY = `${BASE_KEY}${Math.floor(Math.random() * 100)}`;
      const reponseCretateConfluence = await createConfluenceSpace(KEY);

      console.log("responseCreateConfluece", reponseCretateConfluence);

      if (reponseCretateConfluence.id) {
        await invoke("createErDiagramPage", {
          spaceId: reponseCretateConfluence.id,
          projectKey: KEY,
          mermaidDiagramText: diagram,
        });
        await invoke("createInfrastructureDiagramPage", {
          spaceId: reponseCretateConfluence.id,
          projectKey: KEY,
          infrastructureDiagram: infraDiagram,
        });
        await invoke("createPmiDependenciesDiagramPage", {
          spaceId: reponseCretateConfluence.id,
          projectKey: KEY,
          pmiDependenciesDiagram: pmiDiagram,
        });

        await invoke("createStateDiagramPage", {
          spaceId: reponseCretateConfluence.id,
          projectKey: KEY,
          stateDiagram: stateDiagram,
        });

        await invoke("updateHomepageWithPdf", {
          spaceId: reponseCretateConfluence.id,
          projectKey: KEY,
          fileName: title,
          fileBase64: pdfBase64,
        });
        const spaceFullUrl = `${reponseCretateConfluence._links.base}${reponseCretateConfluence._links.webui}`;
        setLinkConfluence(spaceFullUrl);
      }
      const responseCreateJira = await createJiraProject(KEY);
      console.log("responseCreateJira", responseCreateJira);
      const boardId = await getProjectBoardId(KEY);
      console.log("boardId", boardId);
      if (responseCreateJira && boardId) {
        const jiraFullUrl = `https://one-atlas-ejun.atlassian.net/jira/software/c/projects/${responseCreateJira.key}/boards/${boardId}/backlog`;
        setJiraLink(jiraFullUrl);
      }
      console.log("create projects tasks", tasks);
      await createTasksAndDiagram(tasks, KEY, diagram);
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

  const homeHandleClick = async (title, texto, base64File) => {
    setTitle(title);
    setPdfBase64(base64File);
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
      setInfraDiagram(response.infrastructureDiagram);
      setPmiDiagram(response.pmiDependenciesDiagram);
      setStateDiagram(response.stateDiagram);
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
          createProject={(mTasks) => createProjects(mTasks)}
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
