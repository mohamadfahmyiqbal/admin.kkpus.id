import React from 'react';
import { useState, useEffect } from "react";
import {
  Card,
  Spinner,
  Button,
  // eslint-disable-next-line no-unused-vars
  CardBody,
  CardTitle,
  CardText,
} from "react-bootstrap";
import { Plus, FileArrowDown } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const NoTabunganState = ({
  setShowImportModal,
  setShowProgramModal,
}) => {
  const [loading, setLoading] = useState(true);
  const [tabunganData, setTabunganData] = useState(null);

  const fetchTabunganData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tabungan/admin");
      if (res.data?.data?.summary) {
        setTabunganData(res.data.data.summary);
      } else {
        setTabunganData(null);
      }
    } catch (err) {
      Swal.error("Gagal memuat data tabungan", err.message);
      setTabunganData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTabunganData();
  }, []);

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "40vh" }}
      >
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!tabunganData || Object.keys(tabunganData).length === 0) {
    return (
      <Card className="shadow-sm">
        <Card.Body className="text-center py-8">
          <CardTitle className="fw-bold mb-4">Tidak Ada Tabungan</CardTitle>
          <CardText className="text-muted mb-4">
            Belum ada data tabungan untuk ditampilkan. Klik tombol di bawah ini
            untuk mengimpor data atau membuat program tabungan baru.
          </CardText>
          <div className="d-flex justify-content-center gap-3">
            <Button
              variant="primary"
              onClick={() => setShowImportModal(true)}
              className="btn-sm d-flex align-items-center gap-1"
            >
              <FileArrowDown size={18} weight="bold" aria-hidden="true" />
              <span>Import Data</span>
            </Button>
            <Button
              variant="success"
              onClick={() => setShowProgramModal(true)}
              className="btn-sm d-flex align-items-center gap-1"
            >
              <Plus size={18} weight="bold" aria-hidden="true" />
              <span>Buat Program</span>
            </Button>
          </div>
        </Card.Body>
      </Card>
    );
  }

  return null;
};

export default NoTabunganState;
