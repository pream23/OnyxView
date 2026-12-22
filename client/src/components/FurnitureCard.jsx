import React from 'react';
import {
  getFurnitureImage,
  getFurnitureSubtitle,
  getTextureByName,
} from '../constants/textures';

function FurnitureCard({ furniture, isSelected, savedConfig, onSelect }) {
  const displayLength = savedConfig ? savedConfig.length : furniture.length;
  const displayWidth = savedConfig ? savedConfig.width : furniture.width;
  const displayHeight = savedConfig ? savedConfig.height : furniture.height;
  const textureInfo = savedConfig ? getTextureByName(savedConfig.texture) : null;

  return (
    <article
      className={`furniture-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(furniture)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(furniture);
        }
      }}
      aria-pressed={isSelected}
    >
      <div className="furniture-card-image-wrap">
        <img
          src={getFurnitureImage(furniture.name)}
          alt={`${furniture.name} showroom preview`}
          className="furniture-card-image"
        />
        <span className={`card-status-badge ${savedConfig ? 'saved' : 'default'}`}>
          {savedConfig ? 'Saved' : 'Default'}
        </span>
      </div>

      <div className="furniture-card-body">
        <div className="furniture-card-head">
          <div>
            <h3 className="furniture-card-title">{furniture.name}</h3>
            <p className="furniture-card-subtitle">
              {getFurnitureSubtitle(furniture.name)}
            </p>
          </div>
          {textureInfo && (
            <span
              className="mini-swatch"
              style={{ background: textureInfo.swatchBackground }}
              title={`Saved finish: ${textureInfo.name}`}
            />
          )}
        </div>

        <div className="furniture-card-dims">
          <div className="dim-chip">
            <span className="dim-chip-label">L</span>
            <span className="dim-chip-value">{displayLength} mm</span>
          </div>
          <div className="dim-chip">
            <span className="dim-chip-label">W</span>
            <span className="dim-chip-value">{displayWidth} mm</span>
          </div>
          <div className="dim-chip">
            <span className="dim-chip-label">H</span>
            <span className="dim-chip-value">{displayHeight} mm</span>
          </div>
        </div>

        <button
          type="button"
          className={`card-select-btn ${isSelected ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(furniture);
          }}
        >
          {isSelected ? 'Selected' : 'Select / Edit'}
        </button>
      </div>
    </article>
  );
}

export default FurnitureCard;
