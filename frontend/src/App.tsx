import { Toaster } from "sonner";

import { useTheme } from "./context/ThemeContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const { theme } = useTheme();

  return (
    <>
      <AppRoutes />
      <Toaster theme={theme} richColors position="top-right" />
    </>
  );
}

export default App;
