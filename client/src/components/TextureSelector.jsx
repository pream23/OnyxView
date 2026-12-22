import React from 'react';
import { TEXTURES } from '../constants/textures';

function TextureSelector({ selectedTexture, onSelectTexture, disabled }) {
  return (
    <div className="texture-selector">
      <div className="texture-selector-header">
        <span className="field-label">Texture / Finish</span>
        <span className="selected-texture-label">{selectedTexture}</span>
      </div>

      <div className="texture-grid" role="radiogroup" aria-label="Select furniture texture">
        {TEXTURES.map((texture) => {
          const isActive = selectedTexture === texture.name;
          return (
            <button
              key={texture.name}
              type="button"
              role="radio"
              aria-checked={isActive}
              disabled={disabled}
              className={`texture-swatch-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTexture(texture.name)}
            >
              <div
                className="swatch-preview"
                style={{ background: texture.swatchBackground }}
              >
                {isActive && (
                  <span
                    className={`swatch-check ${texture.textDark ? 'dark' : 'light'}`}
                    aria-hidden="true"
                  >
                    &#10003;
                  </span>
                )}
              </div>
              <div className="swatch-meta">
                <span className="swatch-name">{texture.name}</span>
                <span className="swatch-category">{texture.category}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TextureSelector;
