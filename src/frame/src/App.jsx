import React, { useEffect } from "react";
import { view } from "@forge/bridge";
import Background from "./components/Background";
import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  return (
    <>
      <Background>
        <div className="icon-container">+</div>
        <div className="title-container">
          <h1>POLARIS</h1>
          <h3>From Vision to Execution</h3>
        </div>
        <div className="description">
          <p>
            Polaris transforms project requirements into a clear, structured
            roadmap, breaking down complex projects into smaller, manageable
            tasks and turning ambitious goals into actionable steps, following
            the Scrum methodology.{" "}
          </p>
        </div>
        <div className="button-container">
          <button>Upload Requeriments PDF</button>
        </div>
      </Background>
    </>
  );
};

export default App;
