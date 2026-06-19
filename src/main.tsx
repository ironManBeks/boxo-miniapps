import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/global.css";

/**
 * INFO:
 * - I would consider splitting the styles currently in global.css into multiple files.
 *   This would make maintenance and scaling the style system easier as the codebase grows.

 * - Consider preserving scroll position on back navigation in MiniappListPage.

 * - I would also dedicate more time to testing the application, ensuring components and hooks behave correctly across edge cases and error states.

 * - Do some refactoring, such as code splitting for MiniappDetailPage and useMiniappLaunch.

 * - Maybe also consider implementing lodash for common utility operations,
 *   which can simplify array/object manipulation and improve code clarity in many places.

 * - Would also consider integrating a data-fetching library like Tanstack Query (React Query), but not sure if it fits the requirements for assignment.
*/

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
