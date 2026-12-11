import { useEffect, useState } from "react";
import { view } from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";
import { LoadingPage } from "./pages/LoadingPage";

import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  const [currently, setCurrently] = useState(2);

  const homeHandleClick = () => {
    setCurrently(2);
  };

  const loadingHandleClick = () => {
    setCurrently(3);
  };

  return (
    <>
      <Background>
        <HomePage currently={currently === 1} onClick={homeHandleClick} />
        <LoadingPage
          currently={currently === 2}
          msg={"Analyzing requirements..."}
          onClick={loadingHandleClick}
        />
        <ListTaskPage currently={currently === 3} />
        <LoadingPage
          currently={currently === 4}
          msg={"Building application..."}
          onClick={loadingHandleClick}
        />
      </Background>
    </>
  );
};

export default App;
