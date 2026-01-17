import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import HomePage from "./pages/HomePage";
import StretchGoalsPage from "./pages/StretchGoalsPage";
import StretchGoalsEditorPage from "./pages/StretchGoalsEditorPage";
import SubscriptionPlansPricingPage from "./pages/SubscriptionPlansPricingPage";
import SubscriptionPlansAccountPage from "./pages/SubscriptionPlansAccountPage";
import SubscriptionPlansAdminPage from "./pages/SubscriptionPlansAdminPage";
import ParticleCanvasPage from "./pages/particle-canvas/page";
import EyesPage from "./pages/eyes/page";
import ScratchOffPage from "./pages/scratch-off/page";
import CoinFlipPage from "./pages/coin-flip/page";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="stretch-goals" element={<StretchGoalsPage />} />
          <Route path="stretch-goals/editor" element={<StretchGoalsEditorPage />} />
          <Route path="subscription-plans/pricing" element={<SubscriptionPlansPricingPage />} />
          <Route path="subscription-plans/account" element={<SubscriptionPlansAccountPage />} />
          <Route path="subscription-plans/admin" element={<SubscriptionPlansAdminPage />} />
          <Route path="particle-canvas" element={<ParticleCanvasPage />} />
          <Route path="eyes" element={<EyesPage />} />
          <Route path="scratch-off" element={<ScratchOffPage />} />
          <Route path="coin-flip" element={<CoinFlipPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
