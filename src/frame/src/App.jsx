import { useEffect } from "react";
import { view } from "@forge/bridge";
import Background from "./components/Background";
import { HomePage } from "./pages/HomePage";
import { ListTaskPage } from "./pages/ListTaskPage";

import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  return (
    <>
      <Background>
        <ListTaskPage />
        {/* <HomePage /> */}
      </Background>
    </>
  );
};

export default App;
