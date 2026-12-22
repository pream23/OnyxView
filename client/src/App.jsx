import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Sidebar from './components/Sidebar';
import FurnitureList from './components/FurnitureList';
import FurnitureEditor from './components/FurnitureEditor';
import DashboardOverview from './components/DashboardOverview';
import SavedConfigurations from './components/SavedConfigurations';
import { DEFAULT_TEXTURE } from './constants/textures';
import {
  fetchFurnitureList,
  fetchAllConfigurations,
  fetchConfigurationByFurnitureId,
  saveFurnitureConfiguration,
  getApiErrorMessage,
} from './services/api';

const MAX_DIMENSION_MM = 10000;

/**
 * Validates dimension inputs on the client side before sending to the backend.
 */
function validateFormDimensions(values) {
  const errors = {};
  const fields = ['length', 'width', 'height'];

  for (const key of fields) {
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const raw = String(values[key] ?? '').trim();

    if (!raw) {
      errors[key] = `${label} is required.`;
      continue;
    }

    const num = Number(raw);
    if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
      errors[key] = `${label} must be a positive whole number.`;
      continue;
    }

    if (num > MAX_DIMENSION_MM) {
      errors[key] = `${label} cannot exceed ${MAX_DIMENSION_MM} mm.`;
    }
  }

  return errors;
}

const VIEW_HEADERS = {
  dashboard: {
    title: 'Studio Dashboard',
    description: 'Monitor catalog readiness and review your latest saved MySQL configurations.',
  },
  catalog: {
    title: 'Furniture Configurator',
    description: 'Select a piece below to tailor its dimensions and material finish, then save directly to MySQL.',
  },
  saved: {
    title: 'Saved Configurations',
    description: 'Browse all persisted furniture customizations currently stored in your database.',
  },
};

function App() {
  const [activeView, setActiveView] = useState('catalog');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [furnitureItems, setFurnitureItems] = useState([]);
  const [savedConfigs, setSavedConfigs] = useState([]);
  const [selectedFurniture, setSelectedFurniture] = useState(null);
  const [activeSavedConfig, setActiveSavedConfig] = useState(null);

  const [formValues, setFormValues] = useState({
    length: '',
    width: '',
    height: '',
    texture: DEFAULT_TEXTURE,
  });
  const [validationErrors, setValidationErrors] = useState({});

  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isLoadingConfig, setIsLoadingConfig] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  const editorSectionRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Quick lookup map keyed by furniture_id
  const savedConfigsMap = useMemo(() => {
    const map = {};
    for (const config of savedConfigs) {
      map[config.furnitureId] = config;
    }
    return map;
  }, [savedConfigs]);

  const showNotification = useCallback((type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setNotification({ type, message });
    if (type === 'success' || type === 'info') {
      toastTimerRef.current = setTimeout(() => {
        setNotification(null);
      }, 4500);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  /**
   * Loads the saved configuration for a specific furniture product from MySQL.
   * Falls back to catalog default dimensions and default texture if none is saved yet.
   */
  const loadFurnitureConfiguration = useCallback(
    async (furniture) => {
      if (!furniture) return;

      setIsLoadingConfig(true);
      setValidationErrors({});

      try {
        const saved = await fetchConfigurationByFurnitureId(furniture.id);
        setActiveSavedConfig(saved);

        if (saved) {
          setFormValues({
            length: String(saved.length),
            width: String(saved.width),
            height: String(saved.height),
            texture: saved.texture,
          });
        } else {
          setFormValues({
            length: String(furniture.length),
            width: String(furniture.width),
            height: String(furniture.height),
            texture: DEFAULT_TEXTURE,
          });
        }
      } catch (error) {
        setActiveSavedConfig(null);
        setFormValues({
          length: String(furniture.length),
          width: String(furniture.width),
          height: String(furniture.height),
          texture: DEFAULT_TEXTURE,
        });
        showNotification('error', getApiErrorMessage(error));
      } finally {
        setIsLoadingConfig(false);
      }
    },
    [showNotification]
  );

  /**
   * Initial fetch: retrieves furniture catalog and all saved configurations from Express/MySQL.
   */
  const loadInitialData = useCallback(async () => {
    setIsLoadingCatalog(true);
    try {
      const [furnitureData, configsData] = await Promise.all([
        fetchFurnitureList(),
        fetchAllConfigurations(),
      ]);

      setFurnitureItems(furnitureData);
      setSavedConfigs(configsData);

      if (furnitureData.length > 0) {
        setSelectedFurniture(furnitureData[0]);
      }
    } catch (error) {
      showNotification('error', getApiErrorMessage(error));
    } finally {
      setIsLoadingCatalog(false);
    }
  }, [showNotification]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Whenever the selected furniture changes, fetch its latest saved configuration from the backend
  useEffect(() => {
    if (selectedFurniture) {
      loadFurnitureConfiguration(selectedFurniture);
    }
  }, [selectedFurniture, loadFurnitureConfiguration]);

  const handleSelectFurniture = (furniture, scrollToEditor = false) => {
    setSelectedFurniture(furniture);
    setActiveView('catalog');
    setNotification(null);

    if (scrollToEditor && editorSectionRef.current) {
      setTimeout(() => {
        editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleEditById = (furnitureId) => {
    const found = furnitureItems.find((item) => item.id === furnitureId);
    if (found) {
      handleSelectFurniture(found, true);
    }
  };

  const handleDimensionChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleTextureChange = (textureName) => {
    setFormValues((prev) => ({ ...prev, texture: textureName }));
  };

  const handleResetToDefault = () => {
    if (!selectedFurniture) return;
    setValidationErrors({});
    setFormValues({
      length: String(selectedFurniture.length),
      width: String(selectedFurniture.width),
      height: String(selectedFurniture.height),
      texture: DEFAULT_TEXTURE,
    });
    showNotification(
      'info',
      `Reset ${selectedFurniture.name} fields to default values. Click Save Configuration to persist.`
    );
  };

  const handleSaveConfiguration = async () => {
    if (!selectedFurniture) return;

    const errors = validateFormDimensions(formValues);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      showNotification('error', 'Please fix the highlighted dimension errors before saving.');
      return;
    }

    setValidationErrors({});
    setIsSaving(true);

    try {
      const payload = {
        furnitureId: selectedFurniture.id,
        length: Number(formValues.length),
        width: Number(formValues.width),
        height: Number(formValues.height),
        texture: formValues.texture,
      };

      const result = await saveFurnitureConfiguration(payload);
      setActiveSavedConfig(result.data);

      // Keep saved configurations overview and badges synced with MySQL
      const refreshedConfigs = await fetchAllConfigurations();
      setSavedConfigs(refreshedConfigs);

      showNotification('success', result.message || 'Configuration saved successfully.');
    } catch (error) {
      const backendErrors = error.response?.data?.errors;
      if (backendErrors && typeof backendErrors === 'object') {
        setValidationErrors(backendErrors);
      }
      showNotification('error', getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  // Detect whether current form values differ from the persisted DB values (or defaults)
  const hasUnsavedChanges = useMemo(() => {
    if (!selectedFurniture || isLoadingConfig) return false;

    const baseline = activeSavedConfig
      ? {
          length: String(activeSavedConfig.length),
          width: String(activeSavedConfig.width),
          height: String(activeSavedConfig.height),
          texture: activeSavedConfig.texture,
        }
      : {
          length: String(selectedFurniture.length),
          width: String(selectedFurniture.width),
          height: String(selectedFurniture.height),
          texture: DEFAULT_TEXTURE,
        };

    return (
      String(formValues.length) !== baseline.length ||
      String(formValues.width) !== baseline.width ||
      String(formValues.height) !== baseline.height ||
      formValues.texture !== baseline.texture
    );
  }, [selectedFurniture, activeSavedConfig, formValues, isLoadingConfig]);

  const currentHeader = VIEW_HEADERS[activeView] || VIEW_HEADERS.catalog;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        savedCount={savedConfigs.length}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <h1 className="page-title">{currentHeader.title}</h1>
              <p className="page-description">{currentHeader.description}</p>
            </div>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={loadInitialData}
            disabled={isLoadingCatalog}
            title="Reload catalog and saved configurations from MySQL"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            <span>Refresh</span>
          </button>
        </header>

        {notification && (
          <div className={`alert-banner ${notification.type}`} role="status" aria-live="polite">
            <span className="alert-icon" aria-hidden="true">
              {notification.type === 'success' && '✓'}
              {notification.type === 'error' && '!'}
              {notification.type === 'info' && 'i'}
            </span>
            <span className="alert-message">{notification.message}</span>
            <button
              type="button"
              className="alert-close"
              onClick={() => setNotification(null)}
              aria-label="Dismiss notification"
            >
              &times;
            </button>
          </div>
        )}

        {activeView === 'catalog' && (
          <div className="catalog-view">
            <section className="section-block">
              <div className="section-heading-row">
                <h2>Furniture Collection</h2>
                <span className="section-count">
                  {furnitureItems.length} {furnitureItems.length === 1 ? 'Product' : 'Products'}
                </span>
              </div>
              <FurnitureList
                furnitureItems={furnitureItems}
                selectedFurnitureId={selectedFurniture?.id ?? null}
                savedConfigsMap={savedConfigsMap}
                isLoading={isLoadingCatalog}
                onSelectFurniture={(item) => handleSelectFurniture(item, true)}
              />
            </section>

            <div ref={editorSectionRef} className="editor-anchor">
              <FurnitureEditor
                furniture={selectedFurniture}
                formValues={formValues}
                validationErrors={validationErrors}
                savedConfig={activeSavedConfig}
                hasUnsavedChanges={hasUnsavedChanges}
                isLoadingConfig={isLoadingConfig}
                isSaving={isSaving}
                onDimensionChange={handleDimensionChange}
                onTextureChange={handleTextureChange}
                onSave={handleSaveConfiguration}
                onResetToDefault={handleResetToDefault}
              />
            </div>
          </div>
        )}

        {activeView === 'dashboard' && (
          <DashboardOverview
            furnitureItems={furnitureItems}
            savedConfigs={savedConfigs}
            savedConfigsMap={savedConfigsMap}
            isLoading={isLoadingCatalog}
            onEditFurniture={(item) => handleSelectFurniture(item, true)}
            onOpenCatalog={() => setActiveView('catalog')}
          />
        )}

        {activeView === 'saved' && (
          <SavedConfigurations
            savedConfigs={savedConfigs}
            isLoading={isLoadingCatalog}
            onEditById={handleEditById}
            onOpenCatalog={() => setActiveView('catalog')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
