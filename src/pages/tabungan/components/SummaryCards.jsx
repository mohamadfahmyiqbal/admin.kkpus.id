import React from 'react';
import { useState, useEffect, useCallback } from "react";
import { Card, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import commonApi from "../../utils/api/common";

const TabunganSummaryCards = ({ onRefresh }) => {
  const [summaryCards, setSummaryCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await commonApi.get("/tabungan/admin");
      if (res.data?.data?.summary) {
        const cards = [];
        let idCounter = 1;

        const formatCurrency = (val) =>
          new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
          }).format(val || 0);

        Object.keys(res.data.data.summary)
          .sort((a, b) => b - a)
          .forEach((year) => {
            const yData = res.data.data.summary[year];
            Object.keys(yData).forEach((cat) => {
              cards.push({
                id: idCounter++,
                title: `Tabungan ${cat} (${year})`,
                total: formatCurrency(yData[cat]),
                year,
              });
            });
          });

        setSummaryCards(cards);
      }
    } catch (err) {
      Swal.error("Gagal memuat ringkasan tabungan", err.message);
    } finally {
      setLoading(false);
      onRefresh?.();
    }
  }, [onRefresh]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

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

  return (
    <div className="row g-3">
      {summaryCards.map((card) => (
        <Card key={card.id} className="shadow-sm h-100">
          <Card.Body>
            <Card.Title className="fw-bold text-primary">
              {card.title}
            </Card.Title>
            <Card.Text className="text-end text-lg fw-medium">
              {card.total}
            </Card.Text>
            <small className="text-muted">{card.year}</small>
          </Card.Body>
        </Card>
      ))}
    </div>
  );
};

export default TabunganSummaryCards;
