import React from 'react';
import { Card, Table } from "react-bootstrap";
import { useMemo } from "react";
import { useDashboardData } from "./hooks/useDashboardData.jsx";
import { useDashboardModals } from "./hooks/useDashboardModals.jsx";

const categoryLabel = {
  registration: "Keanggotaan",
  simpanan: "Simpanan",
  jualBeli: "Jual Beli",
  program: "Program / Pinjaman",
  tabungan: "Tabungan",
  investasi: "Investasi Halal",
};

const badgeColor = {
  registration: "primary",
  simpanan: "success",
  jualBeli: "info",
  program: "danger",
  tabungan: "warning",
  investasi: "dark",
};

const getRowFields = (item, category) => {
  const fields = {
    title: item.full_name || item.name || item.item || "-",
    nominal: item.amount || item.principal_amount || item.amount_requested || "-",
    time:
      item.date ||
      item.registered_at ||
      item.submitted_at ||
      item.created_at ||
      "-",
    actionLabel: item.is_manual_payment
      ? "Proses"
      : item.registration_id || category === "registration"
        ? "Review"
        : "Proses",
  };
  return fields;
};
const ApprovalCenter = () => {
  const { loading, categorizedData, totalPending, fetchData } = useDashboardData();
  const {
    handleReviewClick,
    handleWithdrawalReviewClick,
    handleJualBeliReviewClick,
    handleProgramReviewClick,
    handleTabunganReviewClick,
    handleInvestasiReviewClick,
  } = useDashboardModals(fetchData);

  const actionHandlers = {
    registration: handleReviewClick,
    simpanan: handleWithdrawalReviewClick,
    jualBeli: handleJualBeliReviewClick,
    program: handleProgramReviewClick,
    tabungan: handleTabunganReviewClick,
    investasi: handleInvestasiReviewClick,
  };

  const allItems = useMemo(() => {
    const result = [];
    Object.entries(categorizedData || {}).forEach(([category, items]) => {
      (items || []).forEach((item) => {
        result.push({ ...item, _category: category });
      });
    });
    return result;
  }, [categorizedData]);

  return (
    <Card className="border-0 shadow-sm h-100">
      <Card.Header className="bg-white py-3 border-0 d-flex justify-content-between align-items-center">
        <h5 className="mb-0 fw-bold">Approval Center</h5>
        <span className="badge bg-secondary rounded-pill px-3 py-2">
          {totalPending} Menunggu
        </span>
      </Card.Header>
      <Card.Body className="pt-0">
        {loading ? (
          <div className="text-center py-5 text-muted">
            Memuat antrian persetujuan...
          </div>
        ) : allItems.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p className="mb-0">Tidak ada antrian persetujuan</p>
          </div>
        ) : (
          <Table responsive hover className="align-middle small mb-0">
            <thead className="text-muted text-uppercase">
              <tr>
                <th scope="col" className="px-3 py-2 border-0 bg-light rounded-start">
                  Kategori
                </th>
                <th scope="col" className="px-3 py-2 border-0 bg-light">Rincian</th>
                <th scope="col" className="px-3 py-2 border-0 bg-light">Nominal</th>
                <th scope="col" className="px-3 py-2 border-0 bg-light">Waktu</th>
                <th scope="col" className="px-3 py-2 text-end border-0 bg-light rounded-end">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {allItems.map((item) => {
                const category = item._category;
                const fields = getRowFields(item, category);
                const handler = actionHandlers[category];
                return (
                  <tr key={item.id || item._category + "-" + item.full_name}>
                    <td className="px-3 py-3 text-muted border-bottom-0">
                      <span
                        className={`badge bg-${badgeColor[category] || "secondary"} rounded-pill`}
                      >
                        {categoryLabel[category] || category}
                      </span>
                    </td>
                    <td className="px-3 py-3 fw-semibold text-dark border-bottom-0">
                      {fields.title}
                    </td>
                    <td className="px-3 py-3 fw-semibold text-dark border-bottom-0">
                      {fields.nominal}
                    </td>
                    <td className="px-3 py-3 text-muted border-bottom-0">
                      {fields.time}
                    </td>
                    <td className="px-3 py-3 text-end border-bottom-0">
                      <button
                        type="button"
                        className="btn btn-light btn-sm rounded-pill px-3 py-2 shadow-sm border text-primary"
                        onClick={() => handler && handler(item)}
                      >
                        {fields.actionLabel}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
};

export default ApprovalCenter;
