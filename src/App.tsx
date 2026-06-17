import { Routes, Route } from "react-router-dom";
import MiniappListPage from "./pages/MiniappListPage";
import MiniappDetailPage from "./pages/MiniappDetailPage";
import { BoxoSdkProvider, useBoxoSdk } from "./context/BoxoSdkContext";

/**
 * TODO (candidate):
 *
 * 1. SDK Initialization
 *    - Call mockBoxoSdk.init() on mount.
 *    - Handle the case where init() rejects (it fails ~10% of the time).
 *    - Implement a retry mechanism — don't just crash.
 *    - Store the returned SdkConfig (userId, theme, capabilities, etc.)
 *
 * 2. Host Event Subscriptions
 *    - Subscribe to "theme_change" — toggle light/dark theme.
 *    - Subscribe to "deeplink" — navigate to the target miniapp when received.
 *    - Subscribe to "host_pause" / "host_resume" — consider pausing any
 *      running miniapp and resuming it when the host comes back.
 *    - Clean up all subscriptions on unmount.
 *
 * 3. Global State Design
 *    - Think about where SDK state lives and how it flows to children.
 *    - Context? Custom hook? Prop drilling? Justify your choice.
 *    - The SDK should only init once even in StrictMode (double mount in dev).
 *
 * 4. Error Boundary
 *    - If the SDK fails to init after retries, show a degraded experience
 *      (the app should still show miniapps, just without SDK features).
 */

function AppContent() {
  const { status, config, error } = useBoxoSdk();
  const theme = config?.theme ?? "light";

  return (
    <div className={`app-container theme-${theme}`}>
      {status === "degraded" && (
        <div className="sdk-banner sdk-banner--warning" role="status">
          Running without host SDK features. {error}
        </div>
      )}
      <header className="app-header">
        <h1>Boxo Miniapp Hub</h1>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<MiniappListPage />} />
          <Route path="/miniapps/:id" element={<MiniappDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BoxoSdkProvider>
      <AppContent />
    </BoxoSdkProvider>
  );
}

export default App;
