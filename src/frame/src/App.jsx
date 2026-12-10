import React, { useEffect } from "react";
import { view } from "@forge/bridge";
import Background from "./components/Background";
import { StarIcon } from "./components/startIcon";
import { FaFileUpload } from "react-icons/fa";
import { GrDocumentPdf } from "react-icons/gr";

import "./app.css";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  return (
    <>
      <Background>
        <div className="icon-container">{<StarIcon />}</div>
        <div className="title-container">
          <h1 className="title">POLARIS</h1>
          <h3 className="subtitle">From Vision to Execution</h3>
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
          <div className="button">
            <FaFileUpload style={{ fontSize: "32px", color: "white" }} />
            <p>Upload Requeriments in</p>
            <GrDocumentPdf style={{ fontSize: "32px", color: "red" }} />
          </div>
        </div>
      </Background>
    </>
  );
};

export default App;
