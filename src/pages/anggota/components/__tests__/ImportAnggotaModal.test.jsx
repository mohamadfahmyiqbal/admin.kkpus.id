import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

vi.mock("../../../../utils/api/common", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("sweetalert2", () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock("../../../../utils/helpers/importSwal", () => ({
  showImportFailureSwal: vi.fn().mockResolvedValue({}),
}));

import api from "../../../../utils/api/common";
import ImportAnggotaModal from "../ImportAnggotaModal";

describe("ImportAnggotaModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockClear();
    api.post.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders import modal with instructions and download button", () => {
    render(<ImportAnggotaModal show={true} onHide={vi.fn()} onSuccess={vi.fn()} />);
    expect(screen.getByText(/Import Data Anggota Koperasi/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Unduh template Excel import anggota/i })).toBeInTheDocument();
  });

  it("shows validation error when no file selected", async () => {
    render(<ImportAnggotaModal show={true} onHide={vi.fn()} onSuccess={vi.fn()} />);
    const form = document.querySelector("form");
    fireEvent.submit(form);
    await waitFor(() => {
      expect(screen.getByText(/pilih file/i)).toBeInTheDocument();
    });
  });

  it("calls API post on successful upload", async () => {
    api.post.mockResolvedValueOnce({
      data: { success: true, data: { totalImported: 2, totalFailed: 0, errors: [] } },
    });
    render(<ImportAnggotaModal show={true} onHide={vi.fn()} onSuccess={vi.fn()} />);
    const file = new File(["hello"], "test.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const input = screen.getByLabelText(/Unggah File Excel/i);
    fireEvent.change(input, { target: { files: [file] } });
    const form = document.querySelector("form");
    fireEvent.submit(form);
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/anggota/import", expect.any(FormData), expect.any(Object));
    });
  });

  it("disables upload button when uploading", async () => {
    const pending = new Promise(() => {});
    api.post.mockResolvedValueOnce(pending);
    render(<ImportAnggotaModal show={true} onHide={vi.fn()} onSuccess={vi.fn()} />);
    const file = new File(["hello"], "test.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const input = screen.getByLabelText(/Unggah File Excel/i);
    fireEvent.change(input, { target: { files: [file] } });
    const submitBtn = screen.getByRole("button", {
      name: /Unggah dan simpan file Excel/i,
    });
    const form = document.querySelector("form");
    fireEvent.submit(form);
    expect(submitBtn).toBeDisabled();
  });
});
