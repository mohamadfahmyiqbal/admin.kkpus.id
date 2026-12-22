import React from 'react';
import { Form, Button } from "react-bootstrap";

const SearchFilter = ({ colFilters, handleFilterChange, handleResetFilters }) => {
  return (
    <Form inline className="mb-3">
      {Object.entries(colFilters).map(([field, value]) => (
        <Form.Group key={field} controlId={`filter-${field}`}>
          <Form.Label>{field}</Form.Label>
          <Form.Control
            type="text"
            value={value ?? ""}
            onChange={e => handleFilterChange(field, e.target.value)}
          />
        </Form.Group>
      ))}
      <Button variant="secondary" onClick={handleResetFilters}>
        Clear Filters
      </Button>
    </Form>
  );
};

export default SearchFilter;