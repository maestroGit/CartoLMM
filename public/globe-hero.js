/**
 * globe-hero.js
 * Globo terráqueo 3D interactivo 100% Vanilla JS (Canvas 2D ortográfico)
 * Transición fluida Macro (Globo 3D #globeOffersCanvas) <-> Micro (Mapa Leaflet #map)
 */

const DEG_TO_RAD = Math.PI / 180;

// Polígonos simplificados 100% locales de masas continentales para cartografía en esfera 3D
const LANDMASS_POLYGONS = [
  // Península Ibérica y Europa Occidental / Central / Mediterráneo
  [
    [-9.5, 37.0], [-9.3, 43.0], [-5.5, 43.5], [-1.8, 43.4], [-4.5, 48.4],
    [1.8, 51.0], [5.0, 53.3], [8.5, 54.8], [10.5, 57.7], [12.5, 56.0],
    [14.0, 54.0], [20.0, 54.8], [24.0, 56.9], [28.0, 60.0], [20.0, 63.5],
    [18.0, 69.0], [28.0, 71.0], [32.0, 69.0], [40.0, 66.0], [44.0, 58.0],
    [40.0, 48.0], [36.0, 45.0], [30.0, 46.0], [28.0, 41.0], [24.0, 38.0],
    [22.5, 36.5], [19.5, 40.5], [16.0, 41.0], [18.3, 40.0], [15.6, 38.0],
    [12.5, 41.5], [10.0, 44.0], [7.5, 43.7], [3.2, 42.4], [2.1, 41.4],
    [0.0, 38.5], [-2.0, 36.7], [-5.6, 36.0], [-7.5, 37.1], [-9.5, 37.0]
  ],
  // Gran Bretaña e Irlanda
  [
    [-5.5, 50.0], [-3.0, 51.4], [-4.8, 54.5], [-5.8, 58.5], [-2.0, 57.6],
    [-1.4, 54.5], [1.7, 52.5], [1.3, 51.1], [-5.5, 50.0]
  ],
  [
    [-10.2, 51.6], [-9.8, 54.3], [-6.0, 55.2], [-6.2, 52.2], [-10.2, 51.6]
  ],
  // África
  [
    [-6.0, 35.8], [10.0, 37.2], [12.0, 33.0], [25.0, 31.6], [32.5, 31.2],
    [35.0, 27.0], [43.0, 12.6], [51.3, 11.9], [45.0, 2.0], [40.5, -4.0],
    [40.5, -15.0], [35.5, -24.0], [28.0, -33.0], [18.4, -34.4], [14.5, -23.0],
    [12.0, -15.0], [12.2, -5.0], [9.4, 1.0], [8.5, 4.5], [2.0, 6.3],
    [-8.0, 4.5], [-17.5, 14.7], [-16.0, 21.0], [-10.0, 29.0], [-6.0, 35.8]
  ],
  // Madagascar
  [
    [49.3, -12.0], [50.4, -15.5], [47.5, -25.0], [43.5, -25.0], [44.5, -17.0], [49.3, -12.0]
  ],
  // Asia & Oriente Medio
  [
    [27.0, 41.0], [36.0, 41.5], [41.5, 41.5], [48.0, 46.0], [55.0, 55.0],
    [68.0, 69.0], [95.0, 76.0], [130.0, 72.0], [170.0, 66.0], [162.0, 55.0],
    [142.0, 53.0], [135.0, 44.0], [129.0, 35.0], [122.0, 38.0], [121.0, 31.0],
    [114.0, 22.3], [108.0, 16.0], [104.0, 1.3], [98.0, 8.0], [96.0, 16.5],
    [89.0, 22.0], [80.0, 13.0], [77.5, 8.1], [72.5, 20.0], [67.0, 25.0],
    [56.5, 26.0], [59.8, 22.5], [53.0, 16.5], [43.5, 12.6], [35.0, 29.5],
    [35.5, 36.0], [27.0, 37.0], [27.0, 41.0]
  ],
  // Japón
  [
    [130.5, 31.5], [135.5, 34.0], [140.8, 36.0], [141.5, 41.0], [145.0, 44.0],
    [140.0, 42.5], [136.5, 37.0], [130.5, 33.5], [130.5, 31.5]
  ],
  // Australia
  [
    [114.0, -22.0], [129.0, -14.5], [136.5, -12.2], [142.5, -10.8], [150.5, -22.5],
    [153.5, -28.0], [149.8, -37.5], [141.0, -38.4], [135.5, -34.8], [128.0, -32.0],
    [115.0, -34.2], [113.5, -26.0], [114.0, -22.0]
  ],
  // Nueva Zelanda
  [
    [166.5, -46.2], [172.5, -43.5], [178.0, -37.7], [174.0, -35.0], [172.5, -40.8], [166.5, -46.2]
  ],
  // América del Norte
  [
    [-168.0, 65.5], [-161.0, 59.0], [-150.0, 60.5], [-135.0, 57.0], [-125.0, 49.0],
    [-124.2, 40.5], [-117.0, 32.5], [-110.0, 23.0], [-105.0, 20.0], [-92.0, 14.5],
    [-83.0, 9.5], [-79.5, 9.0], [-83.5, 15.0], [-87.0, 21.5], [-97.0, 22.0],
    [-97.0, 26.0], [-89.0, 30.0], [-82.5, 27.5], [-80.2, 25.8], [-81.0, 31.0],
    [-75.5, 35.5], [-70.0, 41.8], [-66.0, 44.5], [-60.0, 46.5], [-55.5, 52.0],
    [-64.0, 60.0], [-78.0, 62.0], [-92.0, 68.0], [-125.0, 71.0], [-156.0, 71.3],
    [-168.0, 65.5]
  ],
  // Groenlandia
  [
    [-52.0, 60.0], [-42.0, 60.5], [-22.0, 70.0], [-18.0, 81.5], [-45.0, 83.0],
    [-68.0, 77.0], [-55.0, 68.0], [-52.0, 60.0]
  ],
  // América del Sur
  [
    [-78.0, 9.0], [-72.0, 12.0], [-62.0, 10.5], [-50.0, 1.5], [-35.0, -5.8],
    [-38.5, -13.0], [-41.0, -22.0], [-48.5, -27.5], [-53.5, -33.8], [-58.0, -38.5],
    [-65.0, -43.0], [-67.5, -54.8], [-73.5, -52.5], [-74.5, -43.0], [-71.6, -33.0],
    [-70.5, -18.5], [-77.2, -12.0], [-81.3, -4.7], [-79.8, 2.0], [-78.0, 9.0]
  ]
];

// Catálogo territorial vitícola (Macro -> Micro en Leaflet)
const VITICULTURAL_NODES = [
  {
    id: 'rioja',
    name: 'D.O.Ca. Rioja',
    shortName: 'Rioja',
    region: 'España · Valle del Ebro',
    lat: 42.4658,
    lng: -2.4499,
    zoom: 11,
    type: 'do',
    featured: true
  },
  {
    id: 'ribera-del-duero',
    name: 'D.O. Ribera del Duero',
    shortName: 'Ribera del Duero',
    region: 'España · Meseta Norte',
    lat: 41.6714,
    lng: -3.6892,
    zoom: 11,
    type: 'do',
    featured: true
  },
  {
    id: 'priorat',
    name: 'D.O.Q. Priorat',
    shortName: 'Priorat',
    region: 'España · Llicorella',
    lat: 41.1736,
    lng: 0.8222,
    zoom: 12,
    type: 'do',
    featured: true
  },
  {
    id: 'rias-baixas',
    name: 'D.O. Rías Baixas',
    shortName: 'Rías Baixas',
    region: 'España · Atlántico',
    lat: 42.4310,
    lng: -8.6444,
    zoom: 11,
    type: 'do',
    featured: true
  },
  {
    id: 'rueda',
    name: 'D.O. Rueda',
    shortName: 'Rueda',
    region: 'España · Duero',
    lat: 41.4116,
    lng: -4.9583,
    zoom: 11,
    type: 'do',
    featured: false
  },
  {
    id: 'toro',
    name: 'D.O. Toro',
    shortName: 'Toro',
    region: 'España · Zamora',
    lat: 41.5222,
    lng: -5.3944,
    zoom: 11,
    type: 'do',
    featured: false
  },
  {
    id: 'bierzo',
    name: 'D.O. Bierzo',
    shortName: 'Bierzo',
    region: 'España · León',
    lat: 42.5478,
    lng: -6.5989,
    zoom: 11,
    type: 'do',
    featured: false
  },
  {
    id: 'cava',
    name: 'D.O. Cava',
    shortName: 'Cava',
    region: 'España · Penedès',
    lat: 41.4253,
    lng: 1.7850,
    zoom: 11,
    type: 'do',
    featured: false
  },
  {
    id: 'bordeaux',
    name: 'Bordeaux Grand Cru',
    shortName: 'Bordeaux',
    region: 'Francia · Garona',
    lat: 44.8378,
    lng: -0.5792,
    zoom: 10,
    type: 'global',
    featured: true
  },
  {
    id: 'toscana',
    name: 'Toscana · Chianti',
    shortName: 'Toscana',
    region: 'Italia · Apeninos',
    lat: 43.4633,
    lng: 11.3144,
    zoom: 10,
    type: 'global',
    featured: true
  },
  {
    id: 'napa',
    name: 'Napa Valley',
    shortName: 'Napa Valley',
    region: 'EE. UU. · California',
    lat: 38.5025,
    lng: -122.2654,
    zoom: 10,
    type: 'global',
    featured: true
  },
  {
    id: 'mendoza',
    name: 'Mendoza · Uco',
    shortName: 'Mendoza',
    region: 'Argentina · Andes',
    lat: -33.5789,
    lng: -69.1419,
    zoom: 10,
    type: 'global',
    featured: true
  },
  {
    id: 'barossa',
    name: 'Barossa Valley',
    shortName: 'Barossa',
    region: 'Australia · Sur',
    lat: -34.5333,
    lng: 138.9500,
    zoom: 10,
    type: 'global',
    featured: true
  }
];

class WineGlobeController {
  constructor() {
    this.canvas = document.getElementById('globeOffersCanvas');
    this.heroView = document.getElementById('globe-hero-view');
    this.btnVistaGlobal = document.getElementById('btn-vista-global');
    this.hudCard = document.getElementById('globe-node-hud');
    this.hudTitle = document.getElementById('globe-hud-title');
    this.hudRegion = document.getElementById('globe-hud-region');
    this.hudAction = document.getElementById('globe-hud-explore');
    this.chipsContainer = document.getElementById('globe-region-chips');

    this.viewMode = 'globe'; // 'globe' | 'map'
    this.nodes = [...VITICULTURAL_NODES];
    this.hoveredNode = null;
    this.selectedNode = this.nodes[0];

    // Estado de rotación 3D (centrado inicialmente en Europa/Península Ibérica)
    this.rotLng = -4;
    this.rotLat = 36;
    this.velLng = 0;
    this.velLat = 0;
    this.zoomScale = 1;
    this.autoRotate = true;
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };

    this.width = 800;
    this.height = 600;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.rafId = null;
    this.projectedNodes = [];

    if (this.canvas && this.heroView) {
      this.init();
    }
  }

  init() {
    this.ctx = this.canvas.getContext('2d');
    this.renderQuickChips();
    this.updateHud(this.selectedNode);
    this.bindEvents();
    this.observeResize();
    this.enrichWithLiveData();
    this.syncViewUI();
    this.startLoop();
  }

  observeResize() {
    const resize = () => {
      if (!this.canvas || !this.heroView) return;
      const rect = this.heroView.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.width = rect.width;
      this.height = rect.height;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    };

    resize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize);
      ro.observe(this.heroView);
    } else {
      window.addEventListener('resize', resize);
    }
  }

  bindEvents() {
    // Arrastre con puntero (ratón y táctil)
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.autoRotate = false;
      this.velLng = 0;
      this.velLat = 0;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture?.(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          this.dragMoved = true;
        }
        const sensitivity = 0.28 / this.zoomScale;
        this.rotLng -= dx * sensitivity;
        this.rotLat = Math.max(-75, Math.min(75, this.rotLat + dy * sensitivity));
        this.velLng = -dx * sensitivity * 0.35;
        this.velLat = dy * sensitivity * 0.35;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      } else {
        this.updateHover(px, py);
      }
    });

    const endDrag = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.releasePointerCapture?.(e.pointerId);

      if (!this.dragMoved) {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const hit = this.findHitNode(px, py);
        if (hit) {
          this.exploreNode(hit);
        }
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredNode = null;
      this.canvas.classList.remove('is-hovering-node');
      if (!this.isDragging) {
        this.autoRotate = true;
      }
    });

    // Zoom suave con rueda
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.viewMode !== 'globe') return;
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.08 : 0.08;
        this.zoomScale = Math.max(0.78, Math.min(1.55, this.zoomScale + delta));
      },
      { passive: false }
    );

    // Botón HUD "Explorar en Mapa"
    if (this.hudAction) {
      this.hudAction.addEventListener('click', () => {
        const target = this.hoveredNode || this.selectedNode || this.nodes[0];
        if (target) this.exploreNode(target);
      });
    }

    // Botón flotante "Vista Global" para regresar al Globo 3D
    if (this.btnVistaGlobal) {
      this.btnVistaGlobal.addEventListener('click', () => this.showGlobe());
    }

    // Controles de cambio de vista en el header
    document.querySelectorAll('[data-view-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetView = btn.getAttribute('data-view-switch');
        if (targetView === 'globe') {
          this.showGlobe();
        } else if (targetView === 'map') {
          this.showMap();
        }
      });
    });

    // Compatibilidad con botón legado #toggle-3d
    const legacyToggle = document.getElementById('toggle-3d');
    if (legacyToggle) {
      legacyToggle.addEventListener('click', () => {
        this.toggleView();
      });
    }
  }

  renderQuickChips() {
    if (!this.chipsContainer) return;
    const featured = VITICULTURAL_NODES.filter((n) => n.featured).slice(0, 6);
    this.chipsContainer.innerHTML = '';

    featured.forEach((node) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'globe-chip';
      btn.textContent = node.shortName;
      btn.setAttribute('aria-label', `Explorar ${node.name} en el mapa`);
      btn.addEventListener('mouseenter', () => {
        this.hoveredNode = node;
        this.selectedNode = node;
        this.updateHud(node);
      });
      btn.addEventListener('click', () => this.exploreNode(node));
      this.chipsContainer.appendChild(btn);
    });
  }

  updateHud(node) {
    if (!node || !this.hudTitle || !this.hudRegion) return;
    this.hudTitle.textContent = node.name;
    this.hudRegion.textContent = node.region || 'Nodo Vitícola BlocksWine';
  }

  async enrichWithLiveData() {
    try {
      const res = await fetch('/api/users?includeWallets=false');
      if (!res.ok) return;
      const payload = await res.json();
      const users = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];

      let added = 0;
      users.forEach((u) => {
        const lat = Number(u?.localizacion?.lat);
        const lng = Number(u?.localizacion?.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        // Evitar duplicar exactamente sobre nodos existentes
        const tooClose = this.nodes.some(
          (n) => Math.abs(n.lat - lat) < 0.35 && Math.abs(n.lng - lng) < 0.35
        );
        if (tooClose) return;

        this.nodes.push({
          id: `user-${u.id || added}`,
          name: u.nombre || 'Bodega BlocksWine',
          shortName: u.nombre || 'Bodega',
          region: u.ciudad || u.pais || 'Nodo Activo',
          lat,
          lng,
          zoom: 13,
          type: 'winery',
          featured: false
        });
        added++;
      });
    } catch {
      // Silencioso si la API local no está disponible en modo estático
    }
  }

  // Proyección ortográfica 3D de (lat, lng) -> (x, y, z)
  projectPoint(lat, lng, radius, cx, cy) {
    const phi = lat * DEG_TO_RAD;
    const lambda = (lng - this.rotLng) * DEG_TO_RAD;
    const phi0 = this.rotLat * DEG_TO_RAD;

    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const cosPhi0 = Math.cos(phi0);
    const sinPhi0 = Math.sin(phi0);
    const cosLam = Math.cos(lambda);
    const sinLam = Math.sin(lambda);

    const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;
    const x = cx + radius * cosPhi * sinLam;
    const y = cy - radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam);

    return { x, y, z, visible: z > 0 };
  }

  findHitNode(px, py) {
    let best = null;
    let minDist = 22;
    for (const item of this.projectedNodes) {
      const dist = Math.hypot(item.x - px, item.y - py);
      if (dist < minDist) {
        minDist = dist;
        best = item.node;
      }
    }
    return best;
  }

  updateHover(px, py) {
    const hit = this.findHitNode(px, py);
    this.hoveredNode = hit;
    if (hit) {
      this.autoRotate = false;
      this.selectedNode = hit;
      this.updateHud(hit);
      this.canvas.classList.add('is-hovering-node');
    } else {
      this.canvas.classList.remove('is-hovering-node');
      if (!this.isDragging) {
        this.autoRotate = true;
      }
    }
  }

  exploreNode(node) {
    this.selectedNode = node;
    this.updateHud(node);

    // Centrar brevemente el globo antes de hacer la transición al mapa plano
    this.autoRotate = false;
    this.rotLng = node.lng;
    this.rotLat = Math.max(-70, Math.min(70, node.lat));

    window.setTimeout(() => {
      this.showMap(node);
    }, 180);
  }

  showMap(targetNode = null) {
    this.viewMode = 'map';
    this.syncViewUI();

    const map = window.mapService?.map;
    if (map) {
      window.setTimeout(() => {
        map.invalidateSize();
        if (targetNode && Number.isFinite(targetNode.lat) && Number.isFinite(targetNode.lng)) {
          map.flyTo([targetNode.lat, targetNode.lng], targetNode.zoom || 11, {
            duration: 1.35,
            easeLinearity: 0.25
          });
        }
      }, 120);
    }

    window.dispatchEvent(
      new CustomEvent('cartolmm:view-changed', {
        detail: { view: 'map', node: targetNode }
      })
    );
  }

  showGlobe() {
    this.viewMode = 'globe';
    this.autoRotate = true;
    this.syncViewUI();

    window.dispatchEvent(
      new CustomEvent('cartolmm:view-changed', {
        detail: { view: 'globe' }
      })
    );
  }

  toggleView() {
    if (this.viewMode === 'globe') {
      this.showMap();
    } else {
      this.showGlobe();
    }
  }

  syncViewUI() {
    const isGlobe = this.viewMode === 'globe';
    if (this.heroView) {
      this.heroView.classList.toggle('is-active', isGlobe);
      this.heroView.setAttribute('aria-hidden', isGlobe ? 'false' : 'true');
    }

    if (this.btnVistaGlobal) {
      this.btnVistaGlobal.classList.toggle('is-visible', !isGlobe);
      this.btnVistaGlobal.setAttribute('aria-hidden', isGlobe ? 'true' : 'false');
    }

    document.querySelectorAll('[data-view-switch]').forEach((btn) => {
      const target = btn.getAttribute('data-view-switch');
      const active = (isGlobe && target === 'globe') || (!isGlobe && target === 'map');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  startLoop() {
    const render = (now) => {
      if (this.viewMode === 'globe') {
        if (!this.isDragging) {
          if (Math.abs(this.velLng) > 0.005 || Math.abs(this.velLat) > 0.005) {
            this.rotLng += this.velLng;
            this.rotLat = Math.max(-75, Math.min(75, this.rotLat + this.velLat));
            this.velLng *= 0.93;
            this.velLat *= 0.93;
          } else if (this.autoRotate) {
            this.rotLng += 0.085;
          }
        }
        this.drawFrame(now * 0.001);
      }
      this.rafId = window.requestAnimationFrame(render);
    };
    this.rafId = window.requestAnimationFrame(render);
  }

  drawFrame(timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!ctx || w <= 0 || h <= 0) return;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const baseRadius = Math.min(w, h) * 0.36;
    const radius = Math.max(120, baseRadius * this.zoomScale);

    // 1. Halo atmosférico exterior (Vino & Oro barrica)
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.28);
    halo.addColorStop(0, 'rgba(139, 30, 63, 0.22)');
    halo.addColorStop(0.55, 'rgba(197, 168, 128, 0.09)');
    halo.addColorStop(1, 'rgba(11, 11, 11, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
    ctx.fill();

    // 2. Esfera base oceánica con sombreado direccional 3D
    const sphereGrad = ctx.createRadialGradient(
      cx - radius * 0.32,
      cy - radius * 0.3,
      radius * 0.1,
      cx,
      cy,
      radius
    );
    sphereGrad.addColorStop(0, '#1e161a');
    sphereGrad.addColorStop(0.55, '#120d10');
    sphereGrad.addColorStop(1, '#080607');

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = sphereGrad;
    ctx.fill();
    ctx.clip();

    // 3. Retícula cartográfica (meridianos y paralelos cada 30°)
    ctx.strokeStyle = 'rgba(197, 168, 128, 0.11)';
    ctx.lineWidth = 0.75;

    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lng = -180; lng <= 180; lng += 6) {
        const p = this.projectPoint(lat, lng, radius, cx, cy);
        if (p.visible) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    for (let lng = -180; lng < 180; lng += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -84; lat <= 84; lat += 6) {
        const p = this.projectPoint(lat, lng, radius, cx, cy);
        if (p.visible) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // 4. Masas continentales locales
    ctx.fillStyle = 'rgba(106, 13, 37, 0.42)';
    ctx.strokeStyle = 'rgba(197, 168, 128, 0.38)';
    ctx.lineWidth = 1;

    for (const poly of LANDMASS_POLYGONS) {
      ctx.beginPath();
      let hasVisible = false;
      let started = false;
      for (let i = 0; i < poly.length; i++) {
        const [lng, lat] = poly[i];
        const p = this.projectPoint(lat, lng, radius, cx, cy);
        if (p.z > -0.15) {
          if (p.z > 0) hasVisible = true;
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
      }
      if (hasVisible) {
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();

    // 5. Borde atmosférico sutil de la esfera
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(197, 168, 128, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 6. Proyectar y dibujar nodos vitícolas visibles
    this.projectedNodes = [];
    const labeledRects = [];

    const candidates = this.nodes
      .map((node) => {
        const p = this.projectPoint(node.lat, node.lng, radius, cx, cy);
        return { node, ...p };
      })
      .filter((item) => item.z > 0.08)
      .sort((a, b) => a.z - b.z);

    for (const item of candidates) {
      const { node, x, y, z } = item;
      const isHovered = this.hoveredNode && this.hoveredNode.id === node.id;
      const isDo = node.type === 'do';
      const alpha = Math.min(1, 0.45 + z * 0.65);

      this.projectedNodes.push({ node, x, y });

      // Pulso animado para nodos D.O. o hovered
      if (isHovered || isDo) {
        const pulse = (Math.sin(timeSec * 2.6 + node.lat) + 1) * 0.5;
        const pulseR = (isHovered ? 14 : 9) + pulse * 5;
        ctx.beginPath();
        ctx.arc(x, y, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = isHovered
          ? 'rgba(247, 147, 26, 0.25)'
          : `rgba(197, 168, 128, ${(0.18 * alpha).toFixed(2)})`;
        ctx.fill();
      }

      // Marcador principal
      const dotRadius = isHovered ? 6.5 : isDo ? 4.8 : 4;
      ctx.beginPath();
      ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = isHovered
        ? '#f7931a'
        : isDo
        ? '#c5a880'
        : '#d94862';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0b0b0b';
      ctx.stroke();

      // Etiquetas legibles sin saturar la esfera
      const shouldLabel = isHovered || (node.featured && z > 0.32);
      if (shouldLabel) {
        ctx.font = isHovered
          ? '600 12px "Segoe UI", system-ui, sans-serif'
          : '500 11px "Segoe UI", system-ui, sans-serif';
        const labelText = isHovered ? node.name : node.shortName;
        const textW = ctx.measureText(labelText).width;
        const boxX = x + 10;
        const boxY = y - 10;
        const boxW = textW + 12;
        const boxH = 20;

        // Evitar solape entre etiquetas (excepto si está en hover)
        const overlaps =
          !isHovered &&
          labeledRects.some(
            (r) =>
              boxX < r.x + r.w + 4 &&
              boxX + boxW + 4 > r.x &&
              boxY < r.y + r.h + 2 &&
              boxY + boxH + 2 > r.y
          );

        if (!overlaps) {
          labeledRects.push({ x: boxX, y: boxY, w: boxW, h: boxH });

          ctx.fillStyle = isHovered ? 'rgba(247, 147, 26, 0.92)' : 'rgba(18, 18, 18, 0.82)';
          ctx.strokeStyle = isHovered ? '#ffb14a' : 'rgba(197, 168, 128, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect?.(boxX, boxY, boxW, boxH, 5);
          if (!ctx.roundRect) {
            ctx.rect(boxX, boxY, boxW, boxH);
          }
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isHovered ? '#0b0b0b' : '#f5f5f5';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, boxX + 6, boxY + boxH / 2);
        }
      }
    }

    ctx.restore();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.cartoGlobeController = new WineGlobeController();
});

export { WineGlobeController, VITICULTURAL_NODES };
