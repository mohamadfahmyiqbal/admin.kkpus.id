import React from 'react';
import { Row, Col, Card, Placeholder } from "react-bootstrap";
import { motion, useReducedMotion } from "framer-motion";

export const MotionCard = ({ children, className = "", ...props }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -5, boxShadow: "0 10px 25px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`h-100 ${className}`}
    >
      <Card className="border-0 shadow-sm h-100" {...props}>
        {children}
      </Card>
    </motion.div>
  );
};

const StatSkeleton = () => (
  <div className="card-body d-flex align-items-center p-3" aria-hidden="true">
    <Placeholder as="div" animation="glow" className="p-2 rounded-3 me-2 flex-shrink-0" style={{ width: 40, height: 40 }} />
    <div className="overflow-hidden flex-grow-1">
      <Placeholder as="h6" animation="glow" size="sm" className="mb-2" style={{ width: "60%" }} />
      <Placeholder as="h5" animation="glow" size="lg" style={{ width: "40%" }} />
    </div>
  </div>
);

const DashboardStats = ({ stats = [], loading = false }) => (
  <Row className="mb-4 g-3" aria-busy={loading}>
    {loading
      ? [0, 1, 2].map((i) => (
          <Col md={4} lg={4} className="mb-3" key={`skeleton-${i}`}>
            <MotionCard>
              <StatSkeleton />
            </MotionCard>
          </Col>
        ))
      : stats.map((s, idx) => (
          <Col md={4} lg={4} className="mb-3" key={s.title || idx}>
            <MotionCard>
              <div className="card-body d-flex align-items-center p-3" aria-label={`Statistik ${s.title}: ${s.value}`}>
                <div
                  className={`p-2 rounded-3 bg-${s.color} bg-opacity-10 text-${s.color} me-2 flex-shrink-0`}
                  aria-hidden="true"
                >
                  {s.icon}
                </div>
                <div className="overflow-hidden">
                  <h6
                    className="text-muted mb-0 fw-semibold text-uppercase text-truncate"
                    style={{ letterSpacing: "0.5px" }}
                    title={s.title}
                  >
                    {s.title}
                  </h6>
                  <h5 className="fw-bold mb-0 text-truncate" title={s.value == null ? "—" : String(s.value)}>
                    {s.value == null ? "—" : s.value}
                  </h5>
                </div>
              </div>
            </MotionCard>
          </Col>
        ))}
  </Row>
);

export default DashboardStats;
