import React from 'react';
import { getFurnitureImage, getTextureByName } from '../constants/textures';

function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SavedConfigurations({
  savedConfigs,
  isLoading,
  onEditById,
  onOpenCatalog,
}) {
  if (isLoading) {
    return (
      <div className="panel-card loading-panel">
        <div className="spinner" aria-hidden="true" />
        <span>Loading saved configurations from MySQL...</span>
      </div>
    );
  }

  if (savedConfigs.length === 0) {
    return (
      <div className="empty-state-card large">
        <h3>No saved configurations yet</h3>
        <p>
          Select any furniture product in the catalog, adjust its dimensions or finish,
          and click <strong>Save Configuration</strong> to store it in MySQL.
        </p>
        <button type="button" className="btn-primary" onClick={onOpenCatalog}>
          Go to Furniture Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="saved-grid">
      {savedConfigs.map((config) => {
        const texture = getTextureByName(config.texture);
        return (
          <article key={config.id} className="saved-config-card">
            <div className="saved-card-media">
              <img
                src={getFurnitureImage(config.furnitureName)}
                alt={config.furnitureName}
                style={{ filter: texture.imageFilter }}
              />
              <div
                className="studio-tint-layer"
                style={{ backgroundColor: texture.overlayColor }}
                aria-hidden="true"
              />
              <span className="card-status-badge saved">Saved</span>
            </div>

            <div className="saved-card-body">
              <div className="saved-card-head">
                <h3>{config.furnitureName}</h3>
                <span className="saved-id-pill">ID #{config.furnitureId}</span>
              </div>

              <div className="saved-texture-row">
                <span
                  className="mini-swatch"
                  style={{ background: texture.swatchBackground }}
                />
                <div>
                  <strong>{config.texture}</strong>
                  <span>{texture.category}</span>
                </div>
              </div>

              <div className="furniture-card-dims">
                <div className="dim-chip">
                  <span className="dim-chip-label">L</span>
                  <span className="dim-chip-value">{config.length} mm</span>
                </div>
                <div className="dim-chip">
                  <span className="dim-chip-label">W</span>
                  <span className="dim-chip-value">{config.width} mm</span>
                </div>
                <div className="dim-chip">
                  <span className="dim-chip-label">H</span>
                  <span className="dim-chip-value">{config.height} mm</span>
                </div>
              </div>

              <p className="saved-updated-at">Updated {formatDate(config.updatedAt)}</p>

              <button
                type="button"
                className="btn-primary full-width"
                onClick={() => onEditById(config.furnitureId)}
              >
                Edit Configuration
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default SavedConfigurations;
