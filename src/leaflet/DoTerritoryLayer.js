/**
 * DoTerritoryLayer.js
 * Capa Leaflet poligonal para Denominaciones de Origen (D.O.)
 * Valida explícitamente el GeoJSON en EPSG:4326 antes de instanciar L.geoJSON
 * y se integra con el control de capas "🍷 Denominaciones de Origen (D.O.)".
 */

const DO_GEOJSON_URL = './data/do_poligonos.geojson';

/**
 * Valida un GeoJSON antes de pasarlo a L.geoJSON.
 * Comprueba:
 *  a) Objeto FeatureCollection con al menos un feature.
 *  b) Cada feature tiene geometry.type en ["Polygon", "MultiPolygon"] y coordinates array.
 *  c) Coordenadas numéricas [lng, lat] dentro de rango EPSG:4326 (sin proyectar).
 *
 * @param {unknown} data
 * @returns {{ valid: boolean, errors: string[], featureCount: number }}
 */
export function validateDoGeoJson(data) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      errors: ['El GeoJSON debe ser un objeto JSON válido.'],
      featureCount: 0
    };
  }

  if (data.type !== 'FeatureCollection') {
    errors.push(`Se esperaba type === "FeatureCollection", recibido: "${String(data.type)}".`);
  }

  if (!Array.isArray(data.features) || data.features.length === 0) {
    errors.push('El FeatureCollection debe contener un array "features" con al menos un elemento.');
    return { valid: false, errors, featureCount: 0 };
  }

  const isValidCoordPair = (coord) => {
    if (!Array.isArray(coord) || coord.length < 2) return false;
    const [lng, lat] = coord;
    if (typeof lng !== 'number' || typeof lat !== 'number') return false;
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
    return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
  };

  const validateRing = (ring, featureIdx, ringLabel) => {
    if (!Array.isArray(ring) || ring.length < 4) {
      errors.push(`Feature[${featureIdx}] (${ringLabel}): el anillo debe tener al menos 4 vértices.`);
      return;
    }
    for (let i = 0; i < ring.length; i++) {
      if (!isValidCoordPair(ring[i])) {
        errors.push(
          `Feature[${featureIdx}] (${ringLabel}) vértice[${i}]: coordenada inválida o fuera de EPSG:4326 (${JSON.stringify(ring[i])}).`
        );
        break;
      }
    }
  };

  data.features.forEach((feature, idx) => {
    if (!feature || typeof feature !== 'object' || feature.type !== 'Feature') {
      errors.push(`Feature[${idx}]: debe tener type === "Feature".`);
      return;
    }

    const geom = feature.geometry;
    if (!geom || typeof geom !== 'object') {
      errors.push(`Feature[${idx}]: falta el objeto "geometry".`);
      return;
    }

    if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') {
      errors.push(
        `Feature[${idx}]: geometry.type debe ser "Polygon" o "MultiPolygon", recibido "${String(geom.type)}".`
      );
      return;
    }

    if (!Array.isArray(geom.coordinates) || geom.coordinates.length === 0) {
      errors.push(`Feature[${idx}]: geometry.coordinates debe ser un array no vacío.`);
      return;
    }

    if (geom.type === 'Polygon') {
      geom.coordinates.forEach((ring, rIdx) => {
        validateRing(ring, idx, `Polygon ring ${rIdx}`);
      });
    } else {
      geom.coordinates.forEach((polygon, pIdx) => {
        if (!Array.isArray(polygon) || polygon.length === 0) {
          errors.push(`Feature[${idx}] (MultiPolygon[${pIdx}]): polígono vacío.`);
          return;
        }
        polygon.forEach((ring, rIdx) => {
          validateRing(ring, idx, `MultiPolygon[${pIdx}] ring ${rIdx}`);
        });
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    featureCount: data.features.length
  };
}

if (typeof window !== 'undefined') {
  window.validateDoGeoJson = validateDoGeoJson;
}

export class DoTerritoryLayer {
  constructor(map, geoJsonUrl = DO_GEOJSON_URL) {
    this.map = map;
    this.geoJsonUrl = geoJsonUrl;
    this.layer = L.layerGroup();
    this.geoJsonLayer = null;
    this.visible = false;
    this.denominaciones = [];
    this.lastValidation = null;

    this.layer.on('add', () => this.show());
    this.layer.on('remove', () => this.hide());
  }

  showControlledNotice(message) {
    const container = document.querySelector('.map-container');
    if (!container) return;

    let notice = document.getElementById('do-geojson-notice');
    if (!notice) {
      notice = document.createElement('div');
      notice.id = 'do-geojson-notice';
      notice.className = 'do-geojson-notice';
      notice.setAttribute('role', 'status');
      container.appendChild(notice);
    }

    notice.textContent = message;
    notice.classList.add('is-visible');

    window.setTimeout(() => {
      notice.classList.remove('is-visible');
    }, 5500);
  }

  async fetchGeoJson() {
    const res = await fetch(this.geoJsonUrl, {
      headers: { Accept: 'application/geo+json, application/json' }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} al cargar ${this.geoJsonUrl}`);
    }
    return res.json();
  }

  async fetchDenominaciones() {
    try {
      const res = await fetch('/api/denominaciones?limit=100');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      return Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
        ? payload
        : [];
    } catch {
      return [];
    }
  }

  async show() {
    if (!this.map) return;
    this.layer.clearLayers();
    this.geoJsonLayer = null;

    try {
      const [geoJsonData, denominaciones] = await Promise.all([
        this.fetchGeoJson(),
        this.fetchDenominaciones()
      ]);

      const validation = validateDoGeoJson(geoJsonData);
      this.lastValidation = validation;

      if (!validation.valid) {
        console.error('❌ [DoTerritoryLayer] GeoJSON inválido. Capa no creada:', validation.errors);
        this.showControlledNotice('No se pudo cargar la capa D.O.: GeoJSON inválido o fuera de EPSG:4326.');
        this.visible = false;
        return;
      }

      this.denominaciones = denominaciones;
      this.renderGeoJson(geoJsonData);
      this.visible = true;
      console.log(
        `✅ [DoTerritoryLayer] GeoJSON validado (${validation.featureCount} polígonos D.O. en EPSG:4326) y cargado en Leaflet.`
      );
    } catch (error) {
      console.error('❌ [DoTerritoryLayer] Error cargando GeoJSON de D.O.:', error);
      this.showControlledNotice('No se pudo cargar el archivo GeoJSON de Denominaciones de Origen.');
      this.visible = false;
    }
  }

  hide() {
    this.visible = false;
    this.geoJsonLayer = null;
    this.layer.clearLayers();
  }

  toggle() {
    if (!this.map) return false;
    if (this.map.hasLayer(this.layer)) {
      this.map.removeLayer(this.layer);
      return false;
    }
    this.map.addLayer(this.layer);
    return true;
  }

  normalizeKey(str = '') {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  buildPopupHtml(props, doData) {
    const title = this.escapeHtml(doData.nombre || props.nombre || 'Denominación de Origen');
    const tipo = this.escapeHtml(doData.tipo || props.tipo || 'D.O.');
    const region = this.escapeHtml(doData.region || props.region || 'España');
    const clima = this.escapeHtml(doData.clima || props.clima || 'Continental / Mediterráneo');

    const variedadesList = Array.isArray(doData.variedades)
      ? doData.variedades.map((v) => (typeof v === 'object' ? v.nombre : v))
      : [];
    const tiposList = Array.isArray(doData.tipos_vino)
      ? doData.tipos_vino.map((t) => (typeof t === 'object' ? t.nombre : t))
      : [];

    const variedadesHtml =
      variedadesList.length > 0
        ? variedadesList
            .slice(0, 4)
            .map((v) => `<span class="do-popup-tag">🍇 ${this.escapeHtml(v)}</span>`)
            .join(' ')
        : '<span class="do-popup-tag">🍇 Variedades autóctonas</span>';

    const tiposHtml =
      tiposList.length > 0
        ? tiposList
            .slice(0, 4)
            .map((t) => `<span class="do-popup-tag do-popup-tag--wine">🍷 ${this.escapeHtml(t)}</span>`)
            .join(' ')
        : '<span class="do-popup-tag do-popup-tag--wine">🍷 Crianza · Reserva</span>';

    return `
      <div class="do-popup-card">
        <div class="do-popup-card__header">
          <strong class="do-popup-card__title">${title}</strong>
          <span class="do-popup-card__badge">${tipo}</span>
        </div>
        <p class="do-popup-card__line">📍 <strong>Región:</strong> ${region}</p>
        <p class="do-popup-card__line">⛅ <strong>Clima:</strong> ${clima}</p>
        <div class="do-popup-card__tags">${variedadesHtml}</div>
        <div class="do-popup-card__tags">${tiposHtml}</div>
      </div>
    `;
  }

  renderGeoJson(geoJsonData) {
    const baseStyle = (feature) => {
      const props = feature?.properties || {};
      return {
        color: props.color || '#8B1E3F',
        weight: 2,
        opacity: 0.9,
        fillColor: props.fillColor || '#6A0D25',
        fillOpacity: 0.26,
        dashArray: '4, 4'
      };
    };

    this.geoJsonLayer = L.geoJSON(geoJsonData, {
      style: baseStyle,
      onEachFeature: (feature, featureLayer) => {
        const props = feature?.properties || {};
        const key = this.normalizeKey(props.id || props.nombre || '');
        const doData =
          this.denominaciones.find((d) => {
            const dKey = this.normalizeKey(d.nombre || '');
            return dKey && key && (dKey.includes(key) || key.includes(dKey));
          }) || {};

        const displayName = doData.nombre || props.nombre || 'Denominación de Origen';

        featureLayer.bindTooltip(`🍷 ${displayName}`, {
          sticky: true,
          direction: 'top',
          className: 'do-polygon-tooltip'
        });

        featureLayer.bindPopup(this.buildPopupHtml(props, doData), {
          className: 'peer-leaflet-popup'
        });

        featureLayer.on('mouseover', () => {
          featureLayer.setStyle({
            weight: 3,
            fillOpacity: 0.45,
            dashArray: ''
          });
          if (featureLayer.bringToFront) {
            featureLayer.bringToFront();
          }
        });

        featureLayer.on('mouseout', () => {
          if (this.geoJsonLayer) {
            this.geoJsonLayer.resetStyle(featureLayer);
          }
        });
      }
    });

    this.layer.addLayer(this.geoJsonLayer);
  }
}

export default DoTerritoryLayer;
