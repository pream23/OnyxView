import React from 'react';
import FurniturePreview from './FurniturePreview';
import TextureSelector from './TextureSelector';
import { getFurnitureSubtitle } from '../constants/textures';

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function FurnitureEditor({
  furniture,
  formValues,
  validationErrors,
  savedConfig,
  hasUnsavedChanges,
  isLoadingConfig,
  isSaving,
  onDimensionChange,
  onTextureChange,
  onSave,
  onResetToDefault,
}) {
  if (!furniture) {
    return (
      <section className="editor-panel empty-editor">
        <h3>Select a furniture piece</h3>
        <p>Choose any item from the catalog above to customize its dimensions and texture.</p>
      </section>
    );
  }

  const isDisabled = isLoadingConfig || isSaving;

  const statusLabel = isLoadingConfig
    ? 'Loading...'
    : hasUnsavedChanges
      ? 'Unsaved Changes'
      : savedConfig
        ? 'Saved in MySQL'
        : 'Default Values';

  const statusClass = hasUnsavedChanges
    ? 'unsaved'
    : savedConfig
      ? 'saved'
      : 'default';

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave();
  };

  return (
    <section className="editor-panel" aria-label={`Configure ${furniture.name}`}>
      <div className="editor-header">
        <div>
          <p className="editor-eyebrow">{getFurnitureSubtitle(furniture.name)}</p>
          <h2 className="editor-title">{furniture.name}</h2>
          {savedConfig?.updatedAt && !isLoadingConfig && (
            <p className="editor-timestamp">
              Last saved: {formatTimestamp(savedConfig.updatedAt)}
            </p>
          )}
        </div>
        <span className={`editor-status-pill ${statusClass}`}>
          <span className="pill-dot" />
          {statusLabel}
        </span>
      </div>

      {isLoadingConfig ? (
        <div className="editor-loading-overlay">
          <div className="spinner" aria-hidden="true" />
          <span>Fetching saved configuration from MySQL...</span>
        </div>
      ) : (
        <div className="editor-grid">
          <FurniturePreview
            furniture={furniture}
            dimensions={formValues}
            textureName={formValues.texture}
          />

          <form className="editor-form" onSubmit={handleSubmit} noValidate>
            <div className="form-section">
              <div className="form-section-head">
                <h3>Dimensions (mm)</h3>
                <span>Positive whole numbers (1 – 10,000 mm)</span>
              </div>

              <div className="dimensions-grid">
                <div className="form-field">
                  <label htmlFor="input-length" className="field-label">
                    Length (mm)
                  </label>
                  <div className="input-with-unit">
                    <input
                      id="input-length"
                      name="length"
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      value={formValues.length}
                      onChange={(e) => onDimensionChange('length', e.target.value)}
                      disabled={isDisabled}
                      className={validationErrors.length ? 'has-error' : ''}
                      placeholder="e.g. 2100"
                    />
                    <span className="input-unit">mm</span>
                  </div>
                  <span className="field-hint">Default: {furniture.length} mm</span>
                  {validationErrors.length && (
                    <span className="field-error" role="alert">
                      {validationErrors.length}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="input-width" className="field-label">
                    Width (mm)
                  </label>
                  <div className="input-with-unit">
                    <input
                      id="input-width"
                      name="width"
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      value={formValues.width}
                      onChange={(e) => onDimensionChange('width', e.target.value)}
                      disabled={isDisabled}
                      className={validationErrors.width ? 'has-error' : ''}
                      placeholder="e.g. 900"
                    />
                    <span className="input-unit">mm</span>
                  </div>
                  <span className="field-hint">Default: {furniture.width} mm</span>
                  {validationErrors.width && (
                    <span className="field-error" role="alert">
                      {validationErrors.width}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="input-height" className="field-label">
                    Height (mm)
                  </label>
                  <div className="input-with-unit">
                    <input
                      id="input-height"
                      name="height"
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      value={formValues.height}
                      onChange={(e) => onDimensionChange('height', e.target.value)}
                      disabled={isDisabled}
                      className={validationErrors.height ? 'has-error' : ''}
                      placeholder="e.g. 850"
                    />
                    <span className="input-unit">mm</span>
                  </div>
                  <span className="field-hint">Default: {furniture.height} mm</span>
                  {validationErrors.height && (
                    <span className="field-error" role="alert">
                      {validationErrors.height}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="form-section">
              <TextureSelector
                selectedTexture={formValues.texture}
                onSelectTexture={onTextureChange}
                disabled={isDisabled}
              />
            </div>

            <div className="editor-actions">
              <button
                type="submit"
                className="btn-primary save-btn"
                disabled={isDisabled}
              >
                {isSaving ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    Saving to MySQL...
                  </>
                ) : (
                  'Save Configuration'
                )}
              </button>

              <button
                type="button"
                className="btn-secondary"
                disabled={isDisabled}
                onClick={onResetToDefault}
              >
                Reset to Default
              </button>
            </div>

            <p className="editor-footer-note">
              {savedConfig
                ? 'Saving updates the existing configuration record for this item in MySQL.'
                : 'Saving creates a persistent configuration record for this item in MySQL.'}
            </p>
          </form>
        </div>
      )}
    </section>
  );
}

export default FurnitureEditor;
