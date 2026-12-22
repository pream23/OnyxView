import React, { useState } from 'react';
import { getFurnitureImage, getTextureByName } from '../constants/textures';

/**
 * Generates SVG fill pattern defs so the proportional elevation blueprint
 * genuinely renders wood grain, woven fabric, or smooth matte finish.
 */
function TexturePatternDefs({ texture, patternId }) {
  if (texture.patternType === 'wood') {
    return (
      <pattern id={patternId} width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill={texture.previewSurface} />
        <path
          d="M0 8 Q10 5, 20 9 T40 8 M0 19 Q12 16, 24 20 T40 19 M0 31 Q10 28, 22 32 T40 31"
          fill="none"
          stroke={texture.previewSecondary}
          strokeWidth="1.6"
          opacity="0.7"
        />
        <path
          d="M0 14 Q14 11, 28 15 T40 14 M0 25 Q8 23, 20 26 T40 25"
          fill="none"
          stroke={texture.previewBorder}
          strokeWidth="0.7"
          opacity="0.45"
        />
      </pattern>
    );
  }

  if (texture.patternType === 'fabric') {
    return (
      <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill={texture.previewSurface} />
        <path
          d="M0 5 H10 M5 0 V10"
          stroke={texture.previewSecondary}
          strokeWidth="1"
          opacity="0.5"
        />
        <circle cx="5" cy="5" r="0.8" fill={texture.previewBorder} opacity="0.35" />
      </pattern>
    );
  }

  return (
    <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill={texture.previewSurface} />
      <rect width="20" height="20" fill="url(#matteSheen)" opacity="0.25" />
    </pattern>
  );
}

/**
 * Renders a proportional front-elevation illustration for each furniture type
 * using the currently entered dimensions (mm) and selected material texture.
 */
function ElevationGraphic({ name = '', length, width, height, texture }) {
  const safeL = Number(length) > 0 ? Number(length) : 1000;
  const safeW = Number(width) > 0 ? Number(width) : 600;
  const safeH = Number(height) > 0 ? Number(height) : 800;

  // Map real-world mm dimensions into a balanced SVG bounding area
  const maxBoxW = 240;
  const maxBoxH = 148;
  const scale = Math.min(maxBoxW / safeL, maxBoxH / safeH);
  const drawW = Math.max(72, Math.round(safeL * scale));
  const drawH = Math.max(54, Math.round(safeH * scale));
  const x = Math.round((320 - drawW) / 2);
  const y = Math.round(176 - drawH);

  const normalized = name.toLowerCase();
  const patternId = `tex-${normalized.replace(/\s+/g, '-')}-${texture.name.replace(/\s+/g, '-')}`;
  const stroke = texture.previewBorder;
  const fill = `url(#${patternId})`;

  const renderShape = () => {
    if (normalized.includes('wardrobe')) {
      const doorW = drawW / 3;
      const bodyH = drawH - 10;
      return (
        <g>
          <rect x={x} y={y} width={drawW} height={bodyH} rx="4" fill={fill} stroke={stroke} strokeWidth="2" />
          <line x1={x + doorW} y1={y} x2={x + doorW} y2={y + bodyH} stroke={stroke} strokeWidth="1.5" />
          <line x1={x + doorW * 2} y1={y} x2={x + doorW * 2} y2={y + bodyH} stroke={stroke} strokeWidth="1.5" />
          <rect x={x + doorW - 9} y={y + bodyH * 0.42} width="3" height="20" rx="1.5" fill={stroke} />
          <rect x={x + doorW + 6} y={y + bodyH * 0.42} width="3" height="20" rx="1.5" fill={stroke} />
          <rect x={x + doorW * 2 + 6} y={y + bodyH * 0.42} width="3" height="20" rx="1.5" fill={stroke} />
          <rect x={x + 8} y={y + bodyH} width={drawW - 16} height="10" rx="2" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    }

    if (normalized.includes('bed')) {
      const headboardH = drawH * 0.56;
      const baseY = y + headboardH * 0.6;
      const baseH = drawH - headboardH * 0.6 - 14;
      return (
        <g>
          <rect x={x} y={y} width={drawW} height={headboardH} rx="8" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x={x + drawW * 0.08} y={y + headboardH * 0.35} width={drawW * 0.38} height={headboardH * 0.3} rx="6" fill="#F8F7F4" stroke="#D5D0C8" strokeWidth="1.2" />
          <rect x={x + drawW * 0.54} y={y + headboardH * 0.35} width={drawW * 0.38} height={headboardH * 0.3} rx="6" fill="#F8F7F4" stroke="#D5D0C8" strokeWidth="1.2" />
          <rect x={x - 3} y={baseY} width={drawW + 6} height={baseH} rx="5" fill="#F1EFEA" stroke="#C8C2B8" strokeWidth="1.5" />
          <rect x={x - 3} y={baseY + baseH * 0.52} width={drawW + 6} height={baseH * 0.48} rx="4" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <rect x={x + 10} y={y + drawH - 14} width="9" height="14" rx="2" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.4" />
          <rect x={x + drawW - 19} y={y + drawH - 14} width="9" height="14" rx="2" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.4" />
        </g>
      );
    }

    if (normalized.includes('table') || normalized.includes('desk')) {
      const topH = Math.max(18, Math.round(drawH * 0.22));
      const legW = Math.max(9, Math.round(drawW * 0.048));
      return (
        <g>
          <rect x={x} y={y} width={drawW} height={topH} rx="3" fill={fill} stroke={stroke} strokeWidth="2" />
          <line x1={x + drawW / 2} y1={y + 4} x2={x + drawW / 2} y2={y + topH - 4} stroke={stroke} strokeWidth="1.2" opacity="0.6" />
          <rect x={x + drawW * 0.22} y={y + topH / 2 - 2} width={drawW * 0.12} height="3.5" rx="1.5" fill={stroke} />
          <rect x={x + drawW * 0.66} y={y + topH / 2 - 2} width={drawW * 0.12} height="3.5" rx="1.5" fill={stroke} />
          <rect x={x + 12} y={y + topH} width={legW} height={drawH - topH} rx="2" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.6" />
          <rect x={x + drawW - 12 - legW} y={y + topH} width={legW} height={drawH - topH} rx="2" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.6" />
        </g>
      );
    }

    // Default / Sofa
    const backH = drawH * 0.56;
    const armW = Math.max(18, Math.round(drawW * 0.095));
    const seatY = y + drawH * 0.44;
    const seatH = drawH * 0.38;
    const innerW = drawW - armW * 2;
    return (
      <g>
        <rect x={x + armW * 0.6} y={y} width={drawW - armW * 1.2} height={backH} rx="10" fill={fill} stroke={stroke} strokeWidth="2" />
        <line x1={x + drawW / 2} y1={y + 6} x2={x + drawW / 2} y2={seatY} stroke={stroke} strokeWidth="1.4" opacity="0.6" />
        <rect x={x} y={y + drawH * 0.26} width={armW} height={seatY + seatH - (y + drawH * 0.26)} rx="7" fill={texture.previewSecondary} stroke={stroke} strokeWidth="2" />
        <rect x={x + drawW - armW} y={y + drawH * 0.26} width={armW} height={seatY + seatH - (y + drawH * 0.26)} rx="7" fill={texture.previewSecondary} stroke={stroke} strokeWidth="2" />
        <rect x={x + armW} y={seatY} width={innerW} height={seatH * 0.56} rx="5" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <line x1={x + drawW / 2} y1={seatY + 3} x2={x + drawW / 2} y2={seatY + seatH * 0.56 - 3} stroke={stroke} strokeWidth="1.4" opacity="0.6" />
        <rect x={x + armW} y={seatY + seatH * 0.56} width={innerW} height={seatH * 0.44} rx="3" fill={texture.previewSecondary} stroke={stroke} strokeWidth="1.6" />
        <rect x={x + 14} y={y + drawH - 15} width="8" height="15" rx="2" fill="#6F5338" />
        <rect x={x + drawW - 22} y={y + drawH - 15} width="8" height="15" rx="2" fill="#6F5338" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 320 218" className="elevation-svg" role="img" aria-label={`Proportional elevation of ${name}`}>
      <defs>
        <linearGradient id="matteSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
        </linearGradient>
        <TexturePatternDefs texture={texture} patternId={patternId} />
      </defs>

      {/* Floor reference line */}
      <line x1="20" y1="176" x2="300" y2="176" stroke="#D5D0C7" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Furniture elevation */}
      {renderShape()}

      {/* Height guide line */}
      <line x1={x - 16} y1={y} x2={x - 16} y2={y + drawH} stroke="#6E6A63" strokeWidth="1.2" />
      <line x1={x - 21} y1={y} x2={x - 11} y2={y} stroke="#6E6A63" strokeWidth="1.2" />
      <line x1={x - 21} y1={y + drawH} x2={x - 11} y2={y + drawH} stroke="#6E6A63" strokeWidth="1.2" />
      <text
        x={x - 24}
        y={y + drawH / 2 + 4}
        textAnchor="end"
        className="svg-dim-label"
      >
        {safeH}
      </text>

      {/* Length guide line */}
      <line x1={x} y1="194" x2={x + drawW} y2="194" stroke="#6E6A63" strokeWidth="1.2" />
      <line x1={x} y1="189" x2={x} y2="199" stroke="#6E6A63" strokeWidth="1.2" />
      <line x1={x + drawW} y1="189" x2={x + drawW} y2="199" stroke="#6E6A63" strokeWidth="1.2" />
      <text x={x + drawW / 2} y="211" textAnchor="middle" className="svg-dim-label">
        L: {safeL} mm &nbsp;|&nbsp; D/W: {safeW} mm
      </text>
    </svg>
  );
}

function FurniturePreview({ furniture, dimensions, textureName }) {
  const [viewMode, setViewMode] = useState('studio');
  const texture = getTextureByName(textureName);

  const lengthDisplay = dimensions.length || furniture.length;
  const widthDisplay = dimensions.width || furniture.width;
  const heightDisplay = dimensions.height || furniture.height;

  return (
    <div className="preview-panel">
      <div className="preview-toolbar">
        <span className="preview-toolbar-label">Live Finish &amp; Scale Preview</span>
        <div className="preview-mode-toggle" role="tablist" aria-label="Preview display mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'studio'}
            className={viewMode === 'studio' ? 'active' : ''}
            onClick={() => setViewMode('studio')}
          >
            Studio Photo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'elevation'}
            className={viewMode === 'elevation' ? 'active' : ''}
            onClick={() => setViewMode('elevation')}
          >
            Elevation
          </button>
        </div>
      </div>

      <div className="preview-stage">
        {viewMode === 'studio' ? (
          <div className="studio-photo-frame">
            <img
              src={getFurnitureImage(furniture.name)}
              alt={`${furniture.name} rendered with ${texture.name}`}
              className="studio-preview-img"
              style={{ filter: texture.imageFilter }}
            />
            <div
              className="studio-tint-layer"
              style={{ backgroundColor: texture.overlayColor }}
              aria-hidden="true"
            />
            <div className="studio-finish-pill">
              <span
                className="studio-finish-dot"
                style={{ background: texture.swatchBackground }}
              />
              <div>
                <strong>{texture.name}</strong>
                <span>{texture.description}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="elevation-stage">
            <ElevationGraphic
              name={furniture.name}
              length={lengthDisplay}
              width={widthDisplay}
              height={heightDisplay}
              texture={texture}
            />
          </div>
        )}
      </div>

      <div className="preview-specs-strip">
        <div className="spec-item">
          <span className="spec-label">Length</span>
          <span className="spec-value">{lengthDisplay} mm</span>
        </div>
        <div className="spec-divider" />
        <div className="spec-item">
          <span className="spec-label">Width</span>
          <span className="spec-value">{widthDisplay} mm</span>
        </div>
        <div className="spec-divider" />
        <div className="spec-item">
          <span className="spec-label">Height</span>
          <span className="spec-value">{heightDisplay} mm</span>
        </div>
        <div className="spec-divider" />
        <div className="spec-item spec-finish">
          <span className="spec-label">Finish</span>
          <span className="spec-value">
            <span
              className="inline-swatch"
              style={{ background: texture.swatchBackground }}
            />
            {texture.name}
          </span>
        </div>
      </div>

      {/* Compact proportional silhouette always visible beneath the studio photo */}
      {viewMode === 'studio' && (
        <div className="mini-elevation-card">
          <div className="mini-elevation-copy">
            <strong>Proportional Material Swatch</strong>
            <span>Updates live as you change dimensions or skin finish</span>
          </div>
          <div className="mini-elevation-svg-wrap">
            <ElevationGraphic
              name={furniture.name}
              length={lengthDisplay}
              width={widthDisplay}
              height={heightDisplay}
              texture={texture}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default FurniturePreview;
