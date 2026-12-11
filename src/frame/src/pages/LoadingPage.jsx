import { RovoIcon } from "@atlaskit/logo/rovo/icon";

import "./loadingPage.css";

export const LoadingPage = ({ currently, msg, index, onClick }) => {
  return (
    <>
      <div
        className="lo-container"
        style={{
          marginLeft: `${currently === index ? "0" : currently > index ? "-100%" : "100%"}`,
          zIndex: "2100",
        }}
      >
        <div className="rovo-icon">
          <RovoIcon appearance="brand" size="large" />
        </div>

        <h1 className="lo-msg">{msg}</h1>
        {/*  <button onClick={onClick}>ir a lista</button> */}
      </div>
    </>
  );
};
