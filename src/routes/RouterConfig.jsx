import { createBrowserRouter, Navigate } from "react-router-dom";
import { encodePageToken } from "../utils/helpers";
import { EncryptedPage } from "./EncryptedPage";
import PrivacyPage from "../pages/auth/components/PrivacyPage";
import TermsPage from "../pages/auth/components/TermsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Navigate to={`/${encodePageToken({ page: "globalSplash" })}`} replace />
    ),
  },
  {
    path: "/:token",
    element: <EncryptedPage />,
  },
  {
    path: "/kebijakan-privasi",
    element: <PrivacyPage />,
  },
  {
    path: "/syarat-ketentuan",
    element: <TermsPage />,
  },
]);

export default router;
