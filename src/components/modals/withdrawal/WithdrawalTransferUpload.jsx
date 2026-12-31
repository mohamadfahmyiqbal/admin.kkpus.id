import { UploadSimple, CheckCircle } from "phosphor-react";

export const WithdrawalTransferUpload = ({
  file,
  preview,
  onFileChange,
}) => {
  return (
    <div className="border-t pt-4 mb-3">
      <h6 className="text-sm font-bold text-neutral-900 mb-3 flex items-center gap-2">
        <UploadSimple size={18} className="text-navy-600" aria-hidden="true" />
        Upload Bukti Transfer Bank
      </h6>
      <div className="mb-3">
        <div
          className={`upload-zone rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
            preview ? "border-success bg-success/5" : "border-neutral-200 bg-neutral-50"
          }`}
          onClick={() => document.getElementById("withdrawalTransferFile").click()}
        >
          <input
            type="file"
            id="withdrawalTransferFile"
            hidden
            accept="image/*,application/pdf"
            onChange={onFileChange}
          />
          {preview ? (
            <div className="flex items-center justify-center gap-3">
              {preview === "pdf" ? (
                <div
                  className="bg-danger/10 text-danger rounded-xl p-3 flex items-center justify-center"
                  style={{ width: "60px", height: "60px" }}
                >
                  <span className="font-bold text-xs">PDF</span>
                </div>
              ) : (
                <img
                  src={preview}
                  alt="Bukti Transfer"
                  className="w-15 h-15 rounded-xl object-cover shadow-sm"
                />
              )}
              <div className="text-left">
                <p className="mb-0 font-bold text-success text-xs">Bukti Terpilih</p>
                <p className="mb-0 text-xs text-neutral-500">{file?.name}</p>
              </div>
              <CheckCircle size={24} className="ml-auto text-success" weight="fill" aria-hidden="true" />
            </div>
          ) : (
            <div className="py-2">
              <UploadSimple size={32} className="text-navy-600 opacity-50 mb-2" aria-hidden="true" />
              <p className="mb-0 font-bold text-neutral-900 text-xs">
                Klik untuk Unggah Bukti Transfer
              </p>
              <p className="mb-0 text-xs text-neutral-500">
                Format JPG, PNG atau PDF (Maks. 2MB)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WithdrawalTransferUpload;
