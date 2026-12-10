import { useState } from "react";
import { StarIcon } from "../components/startIcon";
import { FaFileUpload } from "react-icons/fa";
import { GrDocumentPdf } from "react-icons/gr";
import "../app.css";

export const HomePage = ({ currently, onClick }) => {
  /* const [currently, setCurrently] = useState(true); */
  return (
    <>
      <div
        className="hm-container"
        style={{
          width: "100%",
          height: "100%",
          marginLeft: `${currently === true ? 0 : "-100%"}`,
        }}
      >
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
          <div
            className="button"
            onClick={() => {
              onClick();
            }}
          >
            <FaFileUpload style={{ fontSize: "32px", color: "white" }} />
            <p>Upload Requeriments in</p>
            <GrDocumentPdf style={{ fontSize: "32px", color: "red" }} />
          </div>
        </div>
      </div>
    </>
  );
};
