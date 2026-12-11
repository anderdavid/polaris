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
        let mCurrently = currently + 1;
        /* if (mCurrently === 5) {
          mCurrently = 0;
        } */
        setCurrently(mCurrently);
      }, 1000);
    }
  }, [currently]);

  return (
    <>
      <Background>
        <HomePage currently={currently === 1} onClick={homeHandleClick} />
        <LoadingPage
          currently={currently === 2}
          msg={"Analyzing requirements..."}
          onClick={loadingHandleClick}
        />
        <ListTaskPage
          currently={currently === 3}
          createProject={() => {
            setCurrently(4);
          }}
        />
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
