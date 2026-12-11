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

  const [currently, setCurrently] = useState(1);

  const homeHandleClick = () => {
    setCurrently(2);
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
        <HomePage currently={currently} onClick={homeHandleClick} />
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
