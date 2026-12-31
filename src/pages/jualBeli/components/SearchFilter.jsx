const SearchFilter = ({ colFilters, handleFilterChange, handleResetFilters }) => {
  return (
    <form className="flex flex-wrap gap-2 mb-3" onSubmit={(e) => e.preventDefault()}>
      {Object.entries(colFilters).map(([field, value]) => (
        <div key={field} className="flex flex-col gap-1">
          <label htmlFor={`filter-${field}`} className="text-xs font-medium text-neutral-700">
            {field}
          </label>
          <input
            id={`filter-${field}`}
            type="text"
            value={value ?? ""}
            onChange={(e) => handleFilterChange(field, e.target.value)}
            className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-navy-600 focus:ring-1 focus:ring-navy-600 sm:text-sm"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={handleResetFilters}
        className="px-4 py-2 bg-neutral-200 text-neutral-800 rounded-md font-medium hover:bg-neutral-300 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2"
      >
        Clear Filters
      </button>
    </form>
  );
};

export default SearchFilter;
