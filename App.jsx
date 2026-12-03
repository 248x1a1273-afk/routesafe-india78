import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  Activity, AlertTriangle, Ambulance, ArrowUpRight, CloudRain, Compass,
  Gauge, MapPinned, Menu, Navigation, ShieldCheck, TrafficCone, Waves, Wind
} from 'lucide-react';

const ZOOM_EARTH = 'https://zoom.earth/';
const ROUTE_SAFE = 'https://routesafe-weather-aware-navigation-psi.vercel.app/';

const featureGroups = [
  { title: 'Real-time traffic management', icon: TrafficCone, priority: 'High priority', items: [
    'Live traffic congestion monitoring', 'Accident-based traffic diversions', 'Road closure notifications',
    'Traffic density visualization', 'Alternative routes based on traffic', 'Estimated arrival time (ETA)',
    'Vehicle speed monitoring', 'Traffic signal status and synchronization', 'AI-based traffic congestion prediction'
  ]},
  { title: 'Accident detection and emergency response', icon: Ambulance, items: [
    'Automatic accident detection using AI', 'One-click emergency SOS', 'Ambulance dispatch integration',
    'Nearest hospital identification', 'Police and fire station locations', 'Emergency contact notifications',
    'Accident-prone area identification', 'Live emergency vehicle tracking', 'Emergency route prioritization'
  ]},
  { title: 'Advanced weather and disaster monitoring', icon: CloudRain, items: [
    'Live cyclone tracking and movement prediction', 'Heavy rainfall monitoring', 'Flood-prone area identification',
    'Waterlogging and flooded-road reports', 'Landslide warning zones', 'Lightning and thunderstorm alerts',
    'Heatwave, cold-wave, fog and low-visibility warnings', 'District-wise weather notifications',
    'Red, orange and yellow risk zones', 'Weather-based route blocking and rerouting'
  ]},
  { title: 'AI-powered smart navigation', icon: Compass, items: [
    'Voice navigation in regional languages', 'AI-based safest route recommendation',
    'Weather-risk-based route comparison', 'Avoid accident-prone roads, flooded roads and construction zones',
    'Smart departure-time suggestions', 'Night-time safety recommendations',
    'Route recommendations for different vehicle types'
  ]},
  { title: 'Community and public safety', icon: ShieldCheck, items: [
    'Citizen accident and road-damage reports', 'Pothole, damaged bridge and waterlogging reports',
    'Report traffic violations and unsafe road conditions', 'Community verification of reports',
    'Admin approval and report management', 'Public safety announcements'
  ]}
];

const sectors = [
  ['Smart City Management', 'City-wide traffic monitoring;Road infrastructure monitoring;Public safety dashboards;Smart streetlight and signal management'],
  ['Agriculture Sector', 'Rainfall predictions for farmers;Crop damage and flood alerts;Soil moisture monitoring;Weather-based farming advisories;Agricultural transport route planning'],
  ['Logistics and Supply Chain', 'Live truck tracking;Delivery route optimization;Fuel and toll cost estimation;Weather-based delivery planning;Cargo safety alerts'],
  ['Public Transportation', 'Bus location tracking;Bus arrival-time predictions;Train and metro information;Bus route diversions;Passenger safety notifications'],
  ['Healthcare and Emergency Services', 'Hospital availability directory;Ambulance tracking;Emergency medical route planning;Blood bank directory;Disaster evacuation assistance'],
  ['Tourism and Travel', 'Tourist destination navigation;Weather conditions at destinations;Safe travel recommendations;Tourist emergency assistance;Nearby hotels and fuel stations'],
  ['Marine and Coastal Safety', 'Cyclone alerts for coastal districts;Fishermen safety notifications;Sea condition monitoring;Port weather warnings;Coastal evacuation routes'],
  ['Electric Vehicle and Energy Sector', 'EV charging station locations;Charging availability;Battery range prediction;Charging-stop recommendations;EV-friendly route planning']
];

const aiFeatures = [
  ['AI Risk Prediction', 'Predict dangerous road conditions'],
  ['AI Traffic Prediction', 'Forecast traffic congestion'],
  ['AI Flood Detection', 'Identify flooded roads using images and reports'],
  ['AI Accident Detection', 'Detect possible accidents from camera feeds'],
  ['AI Route Optimization', 'Calculate safer alternative routes'],
  ['AI Weather Assistant', 'Answer weather and travel questions'],
  ['AI Emergency Assistant', 'Recommend emergency actions'],
  ['AI Black Spot Detection', 'Identify accident-prone locations']
];

const districts = [
  ['Guntur', 'Traffic, rainfall and road safety', 16.3067, 80.4365],
  ['Vijayawada', 'Traffic congestion and flood monitoring', 16.5062, 80.6480],
  ['Visakhapatnam', 'Cyclone, coastal and marine warnings', 17.6868, 83.2185],
  ['Krishna', 'Flood and agricultural monitoring', 16.6100, 80.7200],
  ['East Godavari', 'River flooding and cyclone alerts', 17.0005, 82.2400],
  ['Nellore', 'Coastal weather and heavy rainfall', 14.4426, 79.9865],
  ['Tirupati', 'Tourist safety and travel navigation', 13.6288, 79.4192],
  ['Kurnool', 'Heatwave and road safety alerts', 15.8281, 78.0373]
];

function MapPanel() {
  const mapElement = useRef(null);

  useEffect(() => {
    if (!mapElement.current) return undefined;

    // Leaflet's default marker asset paths are not resolved automatically by Vite.
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: markerIcon2x,
      iconUrl: markerIcon,
      shadowUrl: markerShadow
    });

    const map = L.map(mapElement.current).setView([16.8, 80.5], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    districts.forEach(([name, detail, lat, lon]) =>
      L.marker([lat, lon]).addTo(map).bindPopup(`<b>${name}</b><br>${detail}`)
    );
    return () => map.remove();
  }, []);
  return <div ref={mapElement} className="district-map" role="img" aria-label="Map of selected Andhra Pradesh districts" />;
}

function FeatureCard({ group }) {
  const Icon = group.icon;
  return <article className="feature-card">
    <div className="card-heading"><span className="icon-box"><Icon size={20}/></span>
      <div><h3>{group.title}</h3>{group.priority && <span className="priority">{group.priority}</span>}</div>
    </div>
    <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
  </article>;
}

export default function App() {
  const [district, setDistrict] = useState('Guntur');
  const [report, setReport] = useState('');
  const [reports, setReports] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const selected = districts.find(d => d[0] === district);

  useEffect(() => {
    let active = true;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${selected[2]}&longitude=${selected[3]}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`)
      .then(r => { if (!r.ok) throw new Error('Weather service unavailable'); return r.json(); })
      .then(data => { if (active) setWeather(data.current); })
      .catch(() => { if (active) setWeather(null); });
    return () => { active = false; };
  }, [district, selected]);

  function submitReport(e) {
    e.preventDefault();
    if (!report.trim()) return;
    setReports(old => [{ id: Date.now(), district, message: report.trim(), time: new Date().toLocaleString() }, ...old]);
    setReport('');
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><ShieldCheck size={22}/></span>RouteSafe<span className="brand-dot">.</span></a>
      <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu/></button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#live">Live systems</a><a href="#features">Features</a><a href="#sectors">Sectors</a><a href="#andhra">Andhra Pradesh</a>
      </nav>
      <a className="header-cta" href="#live">Open dashboard <ArrowUpRight size={16}/></a>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Activity size={15}/> SMART MOBILITY · WEATHER-AWARE SAFETY</span>
          <h1>Make every journey<br/><span>safer and smarter.</span></h1>
          <p>One place to understand weather risks, monitor road conditions and plan safer journeys across Andhra Pradesh.</p>
          <div className="hero-actions"><a className="primary-btn" href="#live">Explore live systems <ArrowUpRight size={17}/></a><a className="text-link" href="#features">View platform features</a></div>
          <div className="hero-stats"><div><b>24/7</b><small>Situational awareness</small></div><div><b>8</b><small>Initial focus districts</small></div><div><b>5</b><small>Safety feature groups</small></div></div>
        </div>
        <div className="hero-visual"><div className="radar radar-one"></div><div className="radar radar-two"></div><div className="radar-center"><Navigation size={35}/></div><div className="floating-tag tag-top"><span className="live-dot"></span> Safety intelligence</div><div className="floating-tag tag-bottom"><CloudRain size={17}/> Weather-aware routing</div></div>
      </section>

      <section id="live" className="section">
        <div className="section-title"><div><span className="eyebrow">CONNECTED LIVE SYSTEMS</span><h2>Weather + route intelligence</h2></div><p>Connect the weather view and the RouteSafe navigation experience in one dashboard.</p></div>
        <div className="live-grid">
          <article className="live-card weather-card">
            <div className="live-card-top"><span className="icon-box"><Waves size={20}/></span><span className="status-pill"><span className="live-dot"></span> External live service</span></div>
            <h3>Zoom Earth</h3><p>Open satellite, radar, rain and storm tracking to assess changing weather conditions.</p>
            <div className="embed-frame"><iframe title="Zoom Earth weather map" src="https://zoom.earth/" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe><div className="embed-fallback">If the provider blocks embedding, open Zoom Earth in a new tab.</div></div>
            <a className="outline-btn" href={ZOOM_EARTH} target="_blank" rel="noreferrer">Open Zoom Earth <ArrowUpRight size={16}/></a>
          </article>
          <article className="live-card route-card">
            <div className="live-card-top"><span className="icon-box"><MapPinned size={20}/></span><span className="status-pill"><span className="live-dot"></span> RouteSafe application</span></div>
            <h3>Weather-aware navigation</h3><p>Use the RouteSafe application to plan journeys with weather and road-safety context.</p>
            <div className="route-preview"><div className="route-line"></div><span className="route-pin pin-a"></span><span className="route-pin pin-b"></span><div className="route-label label-a">START</div><div className="route-label label-b">DESTINATION</div><div className="route-alert"><AlertTriangle size={16}/> Check weather risks before departure</div></div>
            <a className="primary-btn" href={ROUTE_SAFE} target="_blank" rel="noreferrer">Launch RouteSafe <ArrowUpRight size={16}/></a>
            <a className="secondary-link" href={ROUTE_SAFE} target="_blank" rel="noreferrer">Open in a new tab</a>
          </article>
        </div>
        <div className="weather-strip">
          <div><span className="eyebrow">LOCAL WEATHER SNAPSHOT</span><h3>{district} <small>· Current conditions</small></h3></div>
          <div className="weather-metrics">
            <div><CloudRain/><b>{weather ? `${weather.temperature_2m}°C` : '—'}</b><small>Temperature</small></div>
            <div><Waves/><b>{weather ? `${weather.precipitation} mm` : '—'}</b><small>Precipitation</small></div>
            <div><Wind/><b>{weather ? `${weather.wind_speed_10m} km/h` : '—'}</b><small>Wind speed</small></div>
            <div><Gauge/><b>{weather ? `${weather.relative_humidity_2m}%` : '—'}</b><small>Humidity</small></div>
          </div>
          <p className="data-note">Live values provided by Open-Meteo. Not an official emergency alert service.</p>
        </div>
      </section>

      <section id="features" className="section muted-section">
        <div className="section-title"><div><span className="eyebrow">CORE PLATFORM</span><h2>Safety from road to response</h2></div><p>Core capabilities requested for traffic operations, emergency response, weather monitoring, navigation and public reporting.</p></div>
        <div className="feature-grid">{featureGroups.map(group => <FeatureCard key={group.title} group={group}/>)}</div>
      </section>

      <section id="sectors" className="section">
        <div className="section-title"><div><span className="eyebrow">EXPAND THE ECOSYSTEM</span><h2>Connected sectors</h2></div><p>Extend the same safety and location intelligence to public services and industry.</p></div>
        <div className="sector-grid">{sectors.map(([name, items], i) => <article className="sector-card" key={name}><span className="sector-number">{String(i+1).padStart(2,'0')}</span><h3>{name}</h3><ul>{items.split(';').map(x => <li key={x}>{x}</li>)}</ul></article>)}</div>
      </section>

      <section className="section ai-section">
        <div className="section-title"><div><span className="eyebrow">INTELLIGENCE LAYER</span><h2>AI capabilities</h2></div><p>AI functions can be added incrementally when suitable data sources and validation processes are available.</p></div>
        <div className="ai-grid">{aiFeatures.map(([name, detail], i) => <div className="ai-item" key={name}><span>0{i+1}</span><div><h3>{name}</h3><p>{detail}</p></div></div>)}</div>
      </section>

      <section id="andhra" className="section">
        <div className="section-title"><div><span className="eyebrow">REGIONAL PILOT</span><h2>Start with Andhra Pradesh</h2></div><p>Initial district focus areas from the project brief. Select a district to view its live weather snapshot.</p></div>
        <div className="andhra-layout"><div className="district-list">{districts.map(([name, detail]) => <button className={district === name ? 'district active' : 'district'} key={name} onClick={() => setDistrict(name)}><span><b>{name}</b><small>{detail}</small></span><ArrowUpRight size={16}/></button>)}</div><div className="map-wrap"><MapPanel/><div className="map-caption"><MapPinned size={16}/> Selected Andhra Pradesh pilot locations</div></div></div>
      </section>

      <section className="section report-section">
        <div><span className="eyebrow">COMMUNITY SAFETY</span><h2>Share a road-safety report</h2><p>Demo-only local reporting form. Reports are held in this browser session and are not sent to authorities.</p></div>
        <form className="report-form" onSubmit={submitReport}><label htmlFor="district">District</label><select id="district" value={district} onChange={e => setDistrict(e.target.value)}>{districts.map(d => <option key={d[0]}>{d[0]}</option>)}</select><label htmlFor="report">What did you notice?</label><textarea id="report" value={report} onChange={e => setReport(e.target.value)} placeholder="Describe a pothole, waterlogged road, accident or other hazard…" rows="3" required/><button className="primary-btn" type="submit">Add demo report</button>
          {reports.length > 0 && <div className="report-list"><h3>Reports in this session</h3>{reports.map(r => <div className="report-entry" key={r.id}><b>{r.district}</b><p>{r.message}</p><small>{r.time}</small></div>)}</div>}
        </form>
      </section>
    </main>

    <footer><a className="brand" href="#"><span className="brand-mark"><ShieldCheck size={20}/></span>RouteSafe<span className="brand-dot">.</span></a><p>Smart mobility and weather-aware safety concept · Andhra Pradesh pilot</p><small>Prototype only. Confirm all hazards and emergency instructions with official sources.</small></footer>
  </div>;
}