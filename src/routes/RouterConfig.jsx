import { createBrowserRouter, Navigate } from "react-router-dom";
import { encodePageToken } from "../utils/helpers";
import { EncryptedPage } from "./EncryptedPage";
import PrivacyPage from "../pages/auth/components/PrivacyPage";
import TermsPage from "../pages/auth/components/TermsPage";
import ErrorBoundary from "../components/error/ErrorBoundary";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Navigate to={`/${encodePageToken({ page: "globalSplash" })}`} replace />
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/:token",
    element: <EncryptedPage />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/kebijakan-privasi",
    element: <PrivacyPage />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/syarat-ketentuan",
    element: <TermsPage />,
    errorElement: <ErrorBoundary />,
  },
]);

export default router;
