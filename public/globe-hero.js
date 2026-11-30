/**
 * globe-hero.js
 * Globo terráqueo 3D satélite interactivo 100% Vanilla JS (Canvas 2D ortográfico)
 * Situado en esquina de la vista principal de Leaflet, con mares azules tipo satélite,
 * relieve continental, atmósfera Rayleigh y vuelo directo en Leaflet al clicar un nodo.
 */

const DEG_TO_RAD = Math.PI / 180;

// Polígonos locales de masas continentales e islas principales para aspecto satélite realista
const LANDMASS_POLYGONS = [
  // Península Ibérica y Europa Occidental / Central / Mediterráneo
  {
    type: 'land',
    coords: [
      [-9.5, 37.0], [-9.3, 43.0], [-5.5, 43.5], [-1.8, 43.4], [-4.5, 48.4],
      [1.8, 51.0], [5.0, 53.3], [8.5, 54.8], [10.5, 57.7], [12.5, 56.0],
      [14.0, 54.0], [20.0, 54.8], [24.0, 56.9], [28.0, 60.0], [20.0, 63.5],
      [18.0, 69.0], [28.0, 71.0], [32.0, 69.0], [40.0, 66.0], [44.0, 58.0],
      [40.0, 48.0], [36.0, 45.0], [30.0, 46.0], [28.0, 41.0], [24.0, 38.0],
      [22.5, 36.5], [19.5, 40.5], [16.0, 41.0], [18.3, 40.0], [15.6, 38.0],
      [12.5, 41.5], [10.0, 44.0], [7.5, 43.7], [3.2, 42.4], [2.1, 41.4],
      [0.0, 38.5], [-2.0, 36.7], [-5.6, 36.0], [-7.5, 37.1], [-9.5, 37.0]
    ]
  },
  // Islas Mediterráneas (Baleares, Córcega, Cerdeña, Sicilia)
  { type: 'land', coords: [[1.2, 38.9], [3.2, 39.7], [4.3, 40.0], [2.4, 39.3], [1.2, 38.9]] },
  { type: 'land', coords: [[8.5, 41.4], [9.5, 42.9], [9.3, 41.4], [8.5, 41.4]] },
  { type: 'land', coords: [[8.2, 39.0], [9.7, 39.2], [9.6, 41.2], [8.2, 40.9], [8.2, 39.0]] },
  { type: 'land', coords: [[12.4, 37.8], [15.6, 38.2], [15.1, 36.7], [12.4, 37.8]] },
  // Gran Bretaña e Irlanda
  {
    type: 'land',
    coords: [
      [-5.5, 50.0], [-3.0, 51.4], [-4.8, 54.5], [-5.8, 58.5], [-2.0, 57.6],
      [-1.4, 54.5], [1.7, 52.5], [1.3, 51.1], [-5.5, 50.0]
    ]
  },
  {
    type: 'land',
    coords: [[-10.2, 51.6], [-9.8, 54.3], [-6.0, 55.2], [-6.2, 52.2], [-10.2, 51.6]]
  },
  // Islandia
  { type: 'ice', coords: [[-24.0, 64.0], [-22.0, 66.3], [-14.0, 66.0], [-14.5, 64.0], [-24.0, 64.0]] },
  // África
  {
    type: 'arid',
    coords: [
      [-6.0, 35.8], [10.0, 37.2], [12.0, 33.0], [25.0, 31.6], [32.5, 31.2],
      [35.0, 27.0], [43.0, 12.6], [51.3, 11.9], [45.0, 2.0], [40.5, -4.0],
      [40.5, -15.0], [35.5, -24.0], [28.0, -33.0], [18.4, -34.4], [14.5, -23.0],
      [12.0, -15.0], [12.2, -5.0], [9.4, 1.0], [8.5, 4.5], [2.0, 6.3],
      [-8.0, 4.5], [-17.5, 14.7], [-16.0, 21.0], [-10.0, 29.0], [-6.0, 35.8]
    ]
  },
  // Madagascar
  {
    type: 'land',
    coords: [[49.3, -12.0], [50.4, -15.5], [47.5, -25.0], [43.5, -25.0], [44.5, -17.0], [49.3, -12.0]]
  },
  // Asia & Oriente Medio
  {
    type: 'land',
    coords: [
      [27.0, 41.0], [36.0, 41.5], [41.5, 41.5], [48.0, 46.0], [55.0, 55.0],
      [68.0, 69.0], [95.0, 76.0], [130.0, 72.0], [170.0, 66.0], [162.0, 55.0],
      [142.0, 53.0], [135.0, 44.0], [129.0, 35.0], [122.0, 38.0], [121.0, 31.0],
      [114.0, 22.3], [108.0, 16.0], [104.0, 1.3], [98.0, 8.0], [96.0, 16.5],
      [89.0, 22.0], [80.0, 13.0], [77.5, 8.1], [72.5, 20.0], [67.0, 25.0],
      [56.5, 26.0], [59.8, 22.5], [53.0, 16.5], [43.5, 12.6], [35.0, 29.5],
      [35.5, 36.0], [27.0, 37.0], [27.0, 41.0]
    ]
  },
  // Japón
  {
    type: 'land',
    coords: [
      [130.5, 31.5], [135.5, 34.0], [140.8, 36.0], [141.5, 41.0], [145.0, 44.0],
      [140.0, 42.5], [136.5, 37.0], [130.5, 33.5], [130.5, 31.5]
    ]
  },
  // Australia
  {
    type: 'arid',
    coords: [
      [114.0, -22.0], [129.0, -14.5], [136.5, -12.2], [142.5, -10.8], [150.5, -22.5],
      [153.5, -28.0], [149.8, -37.5], [141.0, -38.4], [135.5, -34.8], [128.0, -32.0],
      [115.0, -34.2], [113.5, -26.0], [114.0, -22.0]
    ]
  },
  // Nueva Zelanda
  {
    type: 'land',
    coords: [[166.5, -46.2], [172.5, -43.5], [178.0, -37.7], [174.0, -35.0], [172.5, -40.8], [166.5, -46.2]]
  },
  // América del Norte
  {
    type: 'land',
    coords: [
      [-168.0, 65.5], [-161.0, 59.0], [-150.0, 60.5], [-135.0, 57.0], [-125.0, 49.0],
      [-124.2, 40.5], [-117.0, 32.5], [-110.0, 23.0], [-105.0, 20.0], [-92.0, 14.5],
      [-83.0, 9.5], [-79.5, 9.0], [-83.5, 15.0], [-87.0, 21.5], [-97.0, 22.0],
      [-97.0, 26.0], [-89.0, 30.0], [-82.5, 27.5], [-80.2, 25.8], [-81.0, 31.0],
      [-75.5, 35.5], [-70.0, 41.8], [-66.0, 44.5], [-60.0, 46.5], [-55.5, 52.0],
      [-64.0, 60.0], [-78.0, 62.0], [-92.0, 68.0], [-125.0, 71.0], [-156.0, 71.3],
      [-168.0, 65.5]
    ]
  },
  // Groenlandia
  {
    type: 'ice',
    coords: [
      [-52.0, 60.0], [-42.0, 60.5], [-22.0, 70.0], [-18.0, 81.5], [-45.0, 83.0],
      [-68.0, 77.0], [-55.0, 68.0], [-52.0, 60.0]
    ]
  },
  // América del Sur
  {
    type: 'land',
    coords: [
      [-78.0, 9.0], [-72.0, 12.0], [-62.0, 10.5], [-50.0, 1.5], [-35.0, -5.8],
      [-38.5, -13.0], [-41.0, -22.0], [-48.5, -27.5], [-53.5, -33.8], [-58.0, -38.5],
      [-65.0, -43.0], [-67.5, -54.8], [-73.5, -52.5], [-74.5, -43.0], [-71.6, -33.0],
      [-70.5, -18.5], [-77.2, -12.0], [-81.3, -4.7], [-79.8, 2.0], [-78.0, 9.0]
    ]
  }
];

// Catálogo territorial vitícola (clic en el globo vuela en Leaflet)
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
    this.widget = document.getElementById('globe-hero-view');
    this.expandBtn = document.getElementById('globe-expand-btn');
    this.hudTitle = document.getElementById('globe-hud-title');
    this.hudRegion = document.getElementById('globe-hud-region');

    this.isExpanded = false;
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

    this.width = 230;
    this.height = 230;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.rafId = null;
    this.projectedNodes = [];

    if (this.canvas && this.widget) {
      this.init();
    }
  }

  init() {
    this.ctx = this.canvas.getContext('2d');
    this.updateHud(this.selectedNode);
    this.bindEvents();
    this.observeResize();
    this.enrichWithLiveData();
    this.startLoop();
  }

  observeResize() {
    const resize = () => {
      if (!this.canvas || !this.widget) return;
      const rect = this.widget.getBoundingClientRect();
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
      ro.observe(this.widget);
    } else {
      window.addEventListener('resize', resize);
    }
  }

  bindEvents() {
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
        const sensitivity = 0.42 / this.zoomScale;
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

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const delta = e.deltaY > 0 ? -0.07 : 0.07;
        this.zoomScale = Math.max(0.85, Math.min(1.35, this.zoomScale + delta));
      },
      { passive: false }
    );

    if (this.expandBtn) {
      this.expandBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isExpanded = !this.isExpanded;
        this.widget.classList.toggle('is-expanded', this.isExpanded);
        this.expandBtn.textContent = this.isExpanded ? '✕' : '⤢';
      });
    }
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
    let minDist = this.isExpanded ? 20 : 16;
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
    this.rotLng = node.lng;
    this.rotLat = Math.max(-70, Math.min(70, node.lat));

    const map = window.mapService?.map;
    if (map && Number.isFinite(node.lat) && Number.isFinite(node.lng)) {
      map.flyTo([node.lat, node.lng], node.zoom || 11, {
        duration: 1.35,
        easeLinearity: 0.25
      });
    }

    if (this.isExpanded) {
      this.isExpanded = false;
      this.widget.classList.remove('is-expanded');
      if (this.expandBtn) this.expandBtn.textContent = '⤢';
    }
  }

  startLoop() {
    const render = (now) => {
      if (!this.isDragging) {
        if (Math.abs(this.velLng) > 0.005 || Math.abs(this.velLat) > 0.005) {
          this.rotLng += this.velLng;
          this.rotLat = Math.max(-75, Math.min(75, this.rotLat + this.velLat));
          this.velLng *= 0.93;
          this.velLat *= 0.93;
        } else if (this.autoRotate) {
          this.rotLng += 0.1;
        }
      }
      this.drawFrame(now * 0.001);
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
    const cy = h * 0.5;
    const marginRatio = this.isExpanded ? 0.39 : 0.43;
    const radius = Math.max(54, Math.min(w, h) * marginRatio * this.zoomScale);

    // 1. Halo atmosférico azul Rayleigh (aspecto planeta desde órbita)
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.18);
    halo.addColorStop(0, 'rgba(72, 168, 255, 0.38)');
    halo.addColorStop(0.55, 'rgba(32, 118, 214, 0.14)');
    halo.addColorStop(1, 'rgba(5, 14, 30, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 2. Océanos azules realistas tipo imagen satélite (iluminación solar + profundidad batimétrica)
    const oceanGrad = ctx.createRadialGradient(
      cx - radius * 0.34,
      cy - radius * 0.32,
      radius * 0.08,
      cx,
      cy,
      radius
    );
    oceanGrad.addColorStop(0, '#2c8ae0');
    oceanGrad.addColorStop(0.32, '#1863ac');
    oceanGrad.addColorStop(0.68, '#0c3a6e');
    oceanGrad.addColorStop(1, '#04142b');

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = oceanGrad;
    ctx.fill();
    ctx.clip();

    // 3. Reflejo solar especular sutil sobre el océano
    const glint = ctx.createRadialGradient(
      cx - radius * 0.36,
      cy - radius * 0.32,
      0,
      cx - radius * 0.36,
      cy - radius * 0.32,
      radius * 0.55
    );
    glint.addColorStop(0, 'rgba(185, 230, 255, 0.22)');
    glint.addColorStop(0.5, 'rgba(100, 185, 255, 0.06)');
    glint.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glint;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // 4. Retícula cartográfica muy sutil sobre el océano
    ctx.strokeStyle = 'rgba(145, 210, 255, 0.09)';
    ctx.lineWidth = 0.6;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lng = -180; lng <= 180; lng += 8) {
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

    // 5. Masas continentales con tonos satélite (bosque, pradera, árido, hielo) y plataforma costera
    const landGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    landGrad.addColorStop(0, '#5a8f49');
    landGrad.addColorStop(0.5, '#3b6e3c');
    landGrad.addColorStop(1, '#234729');

    const aridGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    aridGrad.addColorStop(0, '#a69664');
    aridGrad.addColorStop(0.55, '#7c7b4b');
    aridGrad.addColorStop(1, '#3b5c34');

    for (const poly of LANDMASS_POLYGONS) {
      ctx.beginPath();
      let hasVisible = false;
      let started = false;
      for (let i = 0; i < poly.coords.length; i++) {
        const [lng, lat] = poly.coords[i];
        const p = this.projectPoint(lat, lng, radius, cx, cy);
        if (p.z > -0.18) {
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
        // Plataforma costera turquesa sutil
        ctx.strokeStyle = 'rgba(72, 195, 235, 0.35)';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        if (poly.type === 'ice') {
          ctx.fillStyle = '#dce8f2';
        } else if (poly.type === 'arid') {
          ctx.fillStyle = aridGrad;
        } else {
          ctx.fillStyle = landGrad;
        }
        ctx.fill();

        ctx.strokeStyle = 'rgba(180, 215, 165, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    // 6. Velo atmosférico y nubes suaves orbitando lentamente
    const cloudDrift = timeSec * 1.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const cLat = -32 + i * 24;
      const cLngStart = ((i * 85 + cloudDrift) % 360) - 180;
      ctx.lineWidth = this.isExpanded ? 4 : 2.4;
      ctx.beginPath();
      let started = false;
      for (let step = 0; step <= 28; step += 4) {
        const p = this.projectPoint(cLat + Math.sin(step * 0.2) * 3, cLngStart + step, radius, cx, cy);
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

    // 7. Sombra nocturna (terminador suave en el borde derecho/inferior)
    const terminator = ctx.createRadialGradient(
      cx - radius * 0.35,
      cy - radius * 0.35,
      radius * 0.45,
      cx,
      cy,
      radius * 1.05
    );
    terminator.addColorStop(0, 'rgba(0, 0, 0, 0)');
    terminator.addColorStop(0.75, 'rgba(2, 10, 24, 0.25)');
    terminator.addColorStop(1, 'rgba(1, 5, 14, 0.65)');
    ctx.fillStyle = terminator;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.restore();

    // 8. Limbo atmosférico brillante
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(120, 200, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 9. Nodos vitícolas interactivos
    this.projectedNodes = [];
    const labeledRects = [];

    const candidates = this.nodes
      .map((node) => {
        const p = this.projectPoint(node.lat, node.lng, radius, cx, cy);
        return { node, ...p };
      })
      .filter((item) => item.z > 0.1)
      .sort((a, b) => a.z - b.z);

    for (const item of candidates) {
      const { node, x, y, z } = item;
      const isHovered = this.hoveredNode && this.hoveredNode.id === node.id;
      const isDo = node.type === 'do';

      this.projectedNodes.push({ node, x, y });

      if (isHovered || isDo) {
        const pulse = (Math.sin(timeSec * 2.8 + node.lat) + 1) * 0.5;
        const pulseR = (isHovered ? 10 : 6) + pulse * 3.5;
        ctx.beginPath();
        ctx.arc(x, y, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = isHovered
          ? 'rgba(247, 147, 26, 0.35)'
          : `rgba(255, 210, 120, ${(0.22 * z).toFixed(2)})`;
        ctx.fill();
      }

      const dotR = isHovered ? 5 : this.isExpanded ? 3.8 : 3.0;
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? '#f7931a' : isDo ? '#ffd166' : '#ff5c77';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = '#071426';
      ctx.stroke();

      // Etiquetas en hover o cuando está ampliado
      const shouldLabel = isHovered || (this.isExpanded && node.featured && z > 0.35);
      if (shouldLabel) {
        ctx.font = isHovered
          ? '600 11px "Segoe UI", system-ui, sans-serif'
          : '500 10px "Segoe UI", system-ui, sans-serif';
        const labelText = isHovered ? node.name : node.shortName;
        const textW = ctx.measureText(labelText).width;
        const boxX = Math.min(w - textW - 18, x + 8);
        const boxY = Math.max(8, y - 9);
        const boxW = textW + 10;
        const boxH = 18;

        const overlaps =
          !isHovered &&
          labeledRects.some(
            (r) =>
              boxX < r.x + r.w + 3 &&
              boxX + boxW + 3 > r.x &&
              boxY < r.y + r.h + 2 &&
              boxY + boxH + 2 > r.y
          );

        if (!overlaps) {
          labeledRects.push({ x: boxX, y: boxY, w: boxW, h: boxH });
          ctx.fillStyle = isHovered ? 'rgba(247, 147, 26, 0.94)' : 'rgba(6, 16, 32, 0.85)';
          ctx.strokeStyle = isHovered ? '#ffd166' : 'rgba(130, 195, 255, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect?.(boxX, boxY, boxW, boxH, 4);
          if (!ctx.roundRect) ctx.rect(boxX, boxY, boxW, boxH);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isHovered ? '#07101e' : '#f5f8ff';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, boxX + 5, boxY + boxH / 2);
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
