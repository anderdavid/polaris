import { useEffect, useState } from "react";
import { view } from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";

import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  const [currently, setCurrently] = useState(1);

  const homeHandleClick = () => {
    setCurrently(2);
  };

  return (
    <>
      <Background>
        <HomePage currently={currently === 1} onClick={homeHandleClick} />
        <ListTaskPage currently={currently === 2} />
      </Background>
    </>
  );
};

export default App;
