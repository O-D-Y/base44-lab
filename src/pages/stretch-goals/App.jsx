import React from "react";
import { Routes, Route } from "react-router-dom";

import StretchGoalsHomePage from "./stretch-goals-home";
import StretchGoals from "./stretch-goals";
import StretchGoalsEditor from "./stretch-goals-editor";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StretchGoalsHomePage />} />
      <Route path="/StretchGoals" element={<StretchGoals />} />
      <Route path="/StretchGoalsLab" element={<StretchGoalsEditor />} />
    </Routes>
  );
}
