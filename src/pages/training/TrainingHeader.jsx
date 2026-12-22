import React from 'react';
import { Button, Plus } from "phosphor-react";

const TrainingHeader = ({ activeTab, onAddCurriculum, onAddMaterial, onAddEvaluation }) => {
  return (
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h4 className="fw-bold text-dark mb-0">Manajemen Training & Edukasi</h4>
      {activeTab === "kurikulum" && (
        <Button
          variant="primary"
          onClick={() => {
            onAddCurriculum(null);
          }}
          className="fw-medium d-flex align-items-center gap-2 px-3 shadow-sm rounded-3"
        >
          <Plus size={18} weight="bold" aria-hidden="true" /> Tambah Kurikulum
        </Button>
      )}
      {activeTab === "materi" && (
        <Button
          variant="primary"
          onClick={() => {
            onAddMaterial(null);
          }}
          className="fw-medium d-flex align-items-center gap-2 px-3 shadow-sm rounded-3"
        >
          <Plus size={18} weight="bold" aria-hidden="true" /> Tambah Materi
        </Button>
      )}
      {activeTab === "evaluasi" && (
        <Button
          variant="primary"
          onClick={() => {
            onAddEvaluation(null);
          }}
          className="fw-medium d-flex align-items-center gap-2 px-3 shadow-sm rounded-3"
        >
          <Plus size={18} weight="bold" aria-hidden="true" /> Tambah Soal Evaluasi
        </Button>
      )}
    </div>
  );
};

export default TrainingHeader;