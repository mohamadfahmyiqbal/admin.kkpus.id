import { createBrowserRouter, Navigate } from "react-router-dom";
import { encodePageToken } from "../utils/helpers";
import { EncryptedPage } from "./EncryptedPage";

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
]);

export default router;
