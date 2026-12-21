import { useState } from "react";
import { StarIcon } from "../components/startIcon";
import { FaFileUpload } from "react-icons/fa";
import { GrDocumentPdf } from "react-icons/gr";
import * as pdfjs from "pdfjs-dist";
import "../app.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export const HomePage = ({ currently, onUpload }) => {
  const onFile = async (e) => {
    const file = e.target.files[0];
    const buf = await e.target.files[0].arrayBuffer();
    const title = await e.target.files[0].name;
    const pdf = await pdfjs.getDocument({ data: buf }).promise;

    let raw = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      raw +=
        `\n--- Página ${i} ---\n` + content.items.map((t) => t.str).join(" ");
    }

    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => {
        resolve(reader.result.split(",")[1]);
      };

      reader.onerror = reject;
    });

    onUpload(title, await formatTexto(raw), base64);
  };

  const formatTexto = (payload) => {
    return payload
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };
  return (
    <>
      <div
        className="hm-container"
        style={{
          width: "100%",
          height: "100%",
          marginLeft: `${currently === 1 ? 0 : "-100%"}`,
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
          <label htmlFor="file-upload" className="button" onChange={onFile}>
            <input id="file-upload" type="file" accept=".pdf" />
            <FaFileUpload style={{ fontSize: "32px", color: "white" }} />
            <p>Upload Requeriments in</p>
            <GrDocumentPdf style={{ fontSize: "32px", color: "red" }} />
          </label>
        </div>
      </div>
    </>
  );
};
