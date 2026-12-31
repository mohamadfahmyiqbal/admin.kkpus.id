import { useState, useEffect } from "react";
import api from "../../../utils/api/common";

const ProtectedDocViewer = ({ url, title }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let currentBlob = null;
    if (url && url !== "#") {
      (async () => {
        try {
          setLoading(true);
          const res = await api.get(url, { responseType: "blob" });
          currentBlob = URL.createObjectURL(res.data);
          setBlobUrl(currentBlob);
        } catch (err) {
          /* console.error: "Failed to load protected file:", err */
          setError(err);
        } finally {
          setLoading(false);
        }
      })();
    } else {
      setLoading(false);
    }

    return () => {
      if (currentBlob) URL.revokeObjectURL(currentBlob);
    };
  }, [url]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-100 text-neutral-500">
        <span
          className="animate-spin inline-block h-4 w-4 border-2 border-current rounded-full mr-2"
          aria-hidden="true"
        />
        Memuat...
      </div>
    );
  }

  if (error || !url || url === "#") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-100 text-danger text-xs">
        Gagal memuat dokumen
      </div>
    );
  }

  return <iframe title={title} className="w-full h-full border-0" src={blobUrl} />;
};

export default ProtectedDocViewer;
