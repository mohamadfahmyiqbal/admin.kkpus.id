import React, { useState, useEffect } from "react";

import { Row, Col, Button, Dropdown } from "react-bootstrap";
import { UploadSimple, DownloadSimple, Trash, MagnifyingGlass, Moon, Sun, Notification, CaretDown, SignOut } from "phosphor-react";

const MembersHeader = ({
  onImport,
  onExport,
  disableExport,
  selectedCount = 0,
  onDeleteBatch,
  globalSearch = "",
  onGlobalSearch,
}) => {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const batchButtonAriaLabel =
    selectedCount === 0
      ? "Tidak ada anggota yang dipilih"
      : `Hapus permanen ${selectedCount} anggota yang dipilih`;

  return (
    <Row className="mb-4 align-items-center">
      <Col md={6}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <h2 className="fw-bold mb-0">Daftar Anggota Koperasi</h2>
        </div>
        <p className="text-muted mb-0">
          Kelola data akun seluruh anggota terdaftar di Paguyuban Usaha Sukses.
        </p>
      </Col>
      <Col md={6} className="text-md-end mt-3 mt-md-0 d-flex flex-wrap gap-2 justify-content-md-end align-items-center">
        {/* Global Search */}
        <div className="relative flex-1 min-w-[220px]">
          <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="anggota-global-search" className="visually-hidden">
            Cari anggota, NIK, transaksi, atau menu...
          </label>
          <input
            type="search"
            id="anggota-global-search"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Cari anggota, NIK, transaksi, atau menu..."
            aria-label="Pencarian global anggota"
            value={globalSearch}
            onChange={(e) => onGlobalSearch?.(e.target.value)}
          />
        </div>

        {/* Theme toggle */}
        <Button
          variant="outline-secondary"
          className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
          onClick={() => setDark((d) => !d)}
          aria-label={dark ? "Mode Terang" : "Mode Gelap"}
          aria-pressed={dark}
        >
          {dark ? <Sun size={18} weight="bold" aria-hidden="true" /> : <Moon size={18} weight="bold" aria-hidden="true" />}
          {dark ? "Mode Terang" : "Mode Gelap"}
        </Button>

        {/* Notification bell */}
        <Button
          variant="outline-secondary"
          className="position-relative d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
          aria-label="Notifikasi"
        >
          <Notification size={18} weight="bold" aria-hidden="true" />
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            aria-label="3 notifikasi belum dibaca"
          >
            3
          </span>
        </Button>

        {selectedCount > 0 && (
          <Button
            variant="danger"
            className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
            onClick={onDeleteBatch}
            aria-label={batchButtonAriaLabel}
          >
            <Trash size={18} weight="bold" aria-hidden="true" />
            Hapus ({selectedCount}) Anggota
          </Button>
        )}
        {selectedCount === 0 && (
          <Button
            variant="danger"
            className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
            disabled
            aria-label={batchButtonAriaLabel}
          >
            <Trash size={18} weight="bold" aria-hidden="true" />
            Hapus (0) Anggota
          </Button>
        )}
        <Button
          variant="outline-primary"
          className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
          onClick={onImport}
          aria-label="Impor data anggota dari Excel"
        >
          <UploadSimple size={18} weight="bold" aria-hidden="true" />
          Import Excel
        </Button>
        <Button
          variant="success"
          className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm text-white"
          onClick={onExport}
          disabled={disableExport}
          aria-label="Ekspor data anggota ke Excel"
        >
          <DownloadSimple size={18} weight="bold" aria-hidden="true" />
          Export Excel
        </Button>

        {/* Account dropdown */}
        <Dropdown align="end">
          <Dropdown.Toggle
            variant="outline-secondary"
            className="d-flex align-items-center gap-2 fw-semibold px-3 shadow-sm"
            aria-label="Akun pengguna"
            aria-haspopup="true"
          >
            <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-white fw-bold" style={{ width: 28, height: 28, fontSize: 12 }}>
              AD
            </span>
            <span className="d-none d-md-inline">Admin</span>
            <CaretDown size={16} aria-hidden="true" />
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Header>
              <div className="fw-bold">Admin</div>
              <div className="text-muted small">Administrator</div>
              <div className="text-muted small">admin@kkpus.id</div>
            </Dropdown.Header>
            <Dropdown.Item disabled>
              {dark ? <Sun size={16} className="me-2" aria-hidden="true" /> : <Moon size={16} className="me-2" aria-hidden="true" />}
              Tema: {dark ? "Gelap" : "Terang"}
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item>
              <SignOut size={16} className="me-2" aria-hidden="true" />
              Keluar
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Col>
    </Row>
  );
};

export default React.memo(MembersHeader);
