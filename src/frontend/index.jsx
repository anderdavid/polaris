import React, { useState, useEffect } from "react";
import ForgeReconciler, { Frame } from "@forge/react";
import {
  Global,
  Sidebar,
  LinkMenuItem,
  ExpandableMenuItem,
  Main,
} from "@forge/react/global";
import { invoke } from "@forge/bridge";

const App = () => {
  return (
    <Global>
      <Main>
        <Frame resource="frame" height="100%" />
      </Main>
    </Global>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
