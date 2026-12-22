import React from 'react';
import { getFurnitureImage, getTextureByName } from '../constants/textures';

function formatRelativeDate(isoString) {
  if (!isoString) return 'Not saved yet';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function DashboardOverview({
  furnitureItems,
  savedConfigs,
  savedConfigsMap,
  isLoading,
  onEditFurniture,
  onOpenCatalog,
}) {
  const latestConfig = savedConfigs.length > 0 ? savedConfigs[0] : null;
  const unconfiguredCount = Math.max(0, furnitureItems.length - savedConfigs.length);

  return (
    <div className="dashboard-view">
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Catalog Products</span>
          <strong className="stat-value">{isLoading ? '—' : furnitureItems.length}</strong>
          <span className="stat-sub">Available in MySQL furniture table</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Saved Configurations</span>
          <strong className="stat-value">{isLoading ? '—' : savedConfigs.length}</strong>
          <span className="stat-sub">Customizations stored in database</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Using Defaults</span>
          <strong className="stat-value">{isLoading ? '—' : unconfiguredCount}</strong>
          <span className="stat-sub">Ready for custom configuration</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Latest Update</span>
          <strong className="stat-value stat-value-sm">
            {latestConfig ? latestConfig.furnitureName : 'None yet'}
          </strong>
          <span className="stat-sub">
            {latestConfig
              ? formatRelativeDate(latestConfig.updatedAt)
              : 'Save an item to see activity'}
          </span>
        </div>
      </div>

      <section className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2>Catalog Overview</h2>
            <p>Live status of each furniture piece synced with your MySQL database.</p>
          </div>
          <button type="button" className="btn-primary" onClick={onOpenCatalog}>
            Open Configurator
          </button>
        </div>

        <div className="table-wrap">
          <table className="overview-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Status</th>
                <th>Dimensions (L × W × H)</th>
                <th>Finish</th>
                <th>Updated</th>
                <th className="align-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {furnitureItems.map((item) => {
                const config = savedConfigsMap[item.id];
                const texture = config ? getTextureByName(config.texture) : null;
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="table-product-cell">
                        <img
                          src={getFurnitureImage(item.name)}
                          alt={item.name}
                          className="table-thumb"
                        />
                        <strong>{item.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className={`card-status-badge inline ${config ? 'saved' : 'default'}`}>
                        {config ? 'Saved' : 'Default'}
                      </span>
                    </td>
                    <td className="mono-cell">
                      {config ? config.length : item.length} &times;{' '}
                      {config ? config.width : item.width} &times;{' '}
                      {config ? config.height : item.height} mm
                    </td>
                    <td>
                      {texture ? (
                        <span className="table-finish-chip">
                          <span
                            className="inline-swatch"
                            style={{ background: texture.swatchBackground }}
                          />
                          {texture.name}
                        </span>
                      ) : (
                        <span className="muted-text">Default (Natural Oak)</span>
                      )}
                    </td>
                    <td className="muted-text">
                      {config ? formatRelativeDate(config.updatedAt) : '—'}
                    </td>
                    <td className="align-right">
                      <button
                        type="button"
                        className="btn-table-action"
                        onClick={() => onEditFurniture(item)}
                      >
                        Configure
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && furnitureItems.length === 0 && (
                <tr>
                  <td colSpan="6" className="table-empty-cell">
                    No furniture products loaded from the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default DashboardOverview;
