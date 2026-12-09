import React, { useEffect } from "react";
import { view } from "@forge/bridge";
import { Text } from "@atlaskit/primitives";

const App = () => {
  useEffect(() => {
    view.theme.enable();
  }, []);

  return <Text>Hello World 1</Text>;
};

export default App;
