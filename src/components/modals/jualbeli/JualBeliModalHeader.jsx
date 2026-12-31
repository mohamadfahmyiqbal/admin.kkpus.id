import React from "react";
// PATH: src/components/modals/jualbeli/JualBeliModalHeader.jsx

import { ShoppingCart } from "phosphor-react";

const JualBeliModalHeader = () => {
  return (
    <div className="border-b border-neutral-200 px-4 pt-4 pb-2 flex items-center justify-between">
      <h2 className="font-bold text-neutral-900 flex items-center gap-3">
        <div className="bg-blue-100 p-2 rounded-xl flex">
          <ShoppingCart size={24} className="text-blue-600" weight="fill" aria-hidden="true" />
        </div>
        Persetujuan Jual Beli
      </h2>
      <button
        type="button"
        className="text-neutral-400 hover:text-neutral-600 transition-colors"
        aria-label="Tutup"
      >
        &times;
      </button>
    </div>
  );
};

export default React.memo(JualBeliModalHeader);
