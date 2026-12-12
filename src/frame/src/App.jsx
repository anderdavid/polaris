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
  const [title, setTitle] = useState("");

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

  const homeHandleClick = async (title, texto) => {
    //setTitle(title);

    //setCurrently(2);
    await analizePdf(texto);

    /*  try {
      console.log("rovoResponse", "loading...");
      const response = await invoke("generateProjectTasks", { texto });
      console.log("rovoResponse", "response: " + JSON.stringify(response));
    } catch (error) {
      console.log("rovoResponse", "error: " + error);
    } */
  };

  const loadingHandleClick = () => {
    setCurrently(3);
  };

  useEffect(() => {
    console.log("currently", currently);
    if (currently === 2) {
      setTimeout(() => {
        setCurrently(3);
      }, 3000);
    }
    if (currently === 4) {
      setTimeout(() => {
        setCurrently(5);
      }, 3000);
    }
  }, [currently]);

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
          createProject={() => {
            setCurrently(4);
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
