import { ProtectedImage } from "../../../components/ui/ProtectedImage";
import { ProtectedFileLink } from "../../../components/ui/ProtectedFileLink";

const FALLBACK_DOC_IMAGE = "https://placehold.co/400x300?text=File+Bukan+Gambar";

const TerminationReasonSection = ({ reason, supportingDocumentPath }) => {
  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">2. Alasan Berhenti</h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        <p className="text-neutral-900 font-medium mb-4">{reason || "Tidak ada alasan yang diberikan."}</p>
        {supportingDocumentPath && (
          <div className="border-t pt-3 border-neutral-200 dark:border-neutral-700">
            <h6 className="font-bold mb-3 mt-4 text-neutral-900">Dokumen Pendukung</h6>
            <div className="text-center p-3 rounded-3 bg-neutral-100 dark:bg-neutral-900 shadow-sm d-inline-block">
              <ProtectedImage
                path={supportingDocumentPath}
                fallback={FALLBACK_DOC_IMAGE}
                className="img-fluid rounded border shadow-sm"
                alt="Dokumen Pendukung"
                style={{ maxHeight: "200px", objectFit: "contain", backgroundColor: "#fff" }}
              />
              <div className="mt-2">
                <ProtectedFileLink
                  path={supportingDocumentPath}
                  className="px-3 py-1 rounded font-medium text-neutral-700 dark:text-neutral-300 transition-colors border border-neutral-300 dark:border-neutral-600 hover:bg-neutral-200 dark:hover:bg-neutral-700 cursor-pointer"
                >
                  Lihat Dokumen
                </ProtectedFileLink>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TerminationReasonSection;