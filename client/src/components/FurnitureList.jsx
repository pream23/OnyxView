import React from 'react';
import FurnitureCard from './FurnitureCard';

function FurnitureList({
  furnitureItems,
  selectedFurnitureId,
  savedConfigsMap,
  isLoading,
  onSelectFurniture,
}) {
  if (isLoading) {
    return (
      <div className="furniture-grid" aria-busy="true" aria-label="Loading furniture catalog">
        {[1, 2, 3, 4].map((placeholder) => (
          <div key={placeholder} className="furniture-card-skeleton">
            <div className="skeleton-img shimmer" />
            <div className="skeleton-line short shimmer" />
            <div className="skeleton-line shimmer" />
            <div className="skeleton-btn shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (!furnitureItems || furnitureItems.length === 0) {
    return (
      <div className="empty-state-card">
        <h3>No furniture products found</h3>
        <p>
          Ensure the MySQL database is running and <code>database/schema.sql</code>{' '}
          has been executed to seed the catalog.
        </p>
      </div>
    );
  }

  return (
    <div className="furniture-grid">
      {furnitureItems.map((item) => (
        <FurnitureCard
          key={item.id}
          furniture={item}
          isSelected={item.id === selectedFurnitureId}
          savedConfig={savedConfigsMap[item.id] || null}
          onSelect={onSelectFurniture}
        />
      ))}
    </div>
  );
}

export default FurnitureList;
