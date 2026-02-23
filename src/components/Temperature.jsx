import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const CityExplorer = () => {
  const [place, setPlace] = useState("");
  const [dish, setDish] = useState("");

  const [weatherNow, setWeatherNow] = useState(null);
  const [citizens, setCitizens] = useState(null);
  const [boys, setBoys] = useState(null);
  const [girls, setGirls] = useState(null);

  const [eduList, setEduList] = useState([]);
  const [waterList, setWaterList] = useState([]);
  const [mealData, setMealData] = useState(null);

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  // 🌍 Main Fetch
  const discoverCity = async () => {
    if (!place.trim()) return;

    setBusy(true);
    setMsg("");
    setWeatherNow(null);
    setCitizens(null);
    setBoys(null);
    setGirls(null);
    setEduList([]);
    setWaterList([]);

    try {
      const geo = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        { params: { name: place, count: 1 } }
      );

      if (!geo.data.results) throw new Error();

      const info = geo.data.results[0];
      const lat = info.latitude;
      const lon = info.longitude;
      const pop = info.population;

      setCitizens(pop || "Unknown");

      if (pop) {
        setBoys(Math.round(pop * 0.53));
        setGirls(Math.round(pop * 0.47));
      }

      const meteo = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        { params: { latitude: lat, longitude: lon, current_weather: true } }
      );

      setWeatherNow(meteo.data.current_weather.temperature);

      await fetchEducation(lat, lon);
      await fetchWater(lat, lon);
    } catch {
      setMsg("❌ City data unavailable");
    } finally {
      setBusy(false);
    }
  };

  // 🎓 Education
  const fetchEducation = async (lat, lon) => {
    const q = `
      [out:json];
      (
        node["amenity"="school"](around:9000,${lat},${lon});
        node["amenity"="college"](around:9000,${lat},${lon});
        node["amenity"="university"](around:9000,${lat},${lon});
      );
      out body;
    `;
    const res = await axios.post(
      "https://overpass-api.de/api/interpreter",
      q,
      { headers: { "Content-Type": "text/plain" } }
    );
    setEduList(res.data.elements.slice(0, 5));
  };

  // 💧 Water
  const fetchWater = async (lat, lon) => {
    const q = `
      [out:json];
      (
        node["natural"="water"](around:12000,${lat},${lon});
        node["waterway"](around:12000,${lat},${lon});
        node["amenity"="drinking_water"](around:12000,${lat},${lon});
      );
      out body;
    `;
    const res = await axios.post(
      "https://overpass-api.de/api/interpreter",
      q,
      { headers: { "Content-Type": "text/plain" } }
    );
    setWaterList(res.data.elements.slice(0, 4));
  };

  // 🍛 Recipe
  const findDish = async () => {
    if (!dish.trim()) return;
    const res = await axios.get(
      "https://www.themealdb.com/api/json/v1/1/search.php",
      { params: { s: dish } }
    );
    setMealData(res.data.meals ? res.data.meals[0] : null);
  };

  // 🌡 Temp color
  const shadeTemp = () => {
    if (weatherNow < 18) return "#d5e465";
    if (weatherNow <= 30) return "#f59e0b";
    return "#dc2626";
  };

  return (
    <div style={style.shell}>
      {/* HEADER */}
      <div style={style.header}>
        <h2 style={style.logo}>🌍 City Explorer</h2>
        <Link to="/" style={style.navLink}>Home</Link>
      </div>

      {/* MAIN */}
      <div style={style.main}>
        {/* SEARCH BAR */}
        <div style={style.searchBox}>
          <input
            placeholder="Type a city name..."
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            style={style.searchInput}
          />
          <button onClick={discoverCity} style={style.searchBtn}>
            {busy ? "Searching..." : "Discover"}
          </button>
        </div>

        {msg && <p style={style.error}>{msg}</p>}

        {/* GRID */}
        <div style={style.grid}>
          {/* WEATHER */}
          {weatherNow !== null && (
            <div style={style.card}>
              <h4>🌡 Temperature</h4>
              <p style={{ ...style.bigText, color: shadeTemp() }}>
                {weatherNow}°C
              </p>
            </div>
          )}

          {/* POPULATION */}
          {citizens && (
            <div style={style.card}>
              <h4>👥 Population</h4>
              <p>Total: {citizens.toLocaleString?.() || citizens}</p>
              <p>Male: {boys?.toLocaleString()}</p>
              <p>Female: {girls?.toLocaleString()}</p>
            </div>
          )}

          {/* EDUCATION */}
          {eduList.length > 0 && (
            <div style={{ ...style.card, gridColumn: "span 2" }}>
              <h4>🎓 Education</h4>
              <table style={style.table}>
                <thead>
                  <tr>
                    <th style={style.th}>Name</th>
                    <th style={style.th}>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {eduList.map((e, i) => (
                    <tr key={i}>
                      <td style={style.td}>{e.tags?.name || "Unknown"}</td>
                      <td style={style.td}>
                        {e.tags?.amenity?.toUpperCase() || "EDU"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* WATER */}
          {waterList.length > 0 && (
            <div style={style.card}>
              <h4>💧 Water</h4>
              <ul>
                {waterList.map((w, i) => (
                  <li key={i}>{w.tags?.name || "Water Source"}</li>
                ))}
              </ul>
            </div>
          )}

          {/* FOOD */}
          <div style={style.card}>
            <h4>🍛 Recipe Finder</h4>
            <input
              placeholder="Enter dish..."
              value={dish}
              onChange={(e) => setDish(e.target.value)}
              style={style.smallInput}
            />
            <button onClick={findDish} style={style.altBtn}>
              Search Food
            </button>

            {mealData && (
              <>
                <h5>{mealData.strMeal}</h5>
                <p style={style.recipeText}>
                  {mealData.strInstructions.substring(0, 180)}...
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const style = {
  shell: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(135deg, #f8fafc, #e2e8f0)",
    color: "#000"
  },
  header: {
    width: "100%",
    padding: "15px 25px",
    background: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
  },
  logo: {
    margin: 0,
    color: "#000"
  },
  navLink: {
    color: "#000",
    textDecoration: "none",
    fontWeight: "bold"
  },
  main: {
    flex: 1,
    padding: "30px"
  },
  searchBox: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px"
  },
  searchInput: {
    flex: 1,
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    color: "#000"
  },
  searchBtn: {
    padding: "12px 20px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #25eb2c, #38bdf8)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "20px"
  },
  card: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "16px",
    color: "#000",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)"
  },
  bigText: {
    fontSize: "36px",
    fontWeight: "bold"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "10px"
  },
  th: {
    background: "#f1f5f9",
    padding: "8px",
    textAlign: "left",
    borderBottom: "1px solid #cbd5e1",
    color: "#000"
  },
  td: {
    padding: "8px",
    borderBottom: "1px solid #e2e8f0",
    color: "#000"
  },
  smallInput: {
    width: "100%",
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    marginBottom: "8px",
    color: "#000"
  },
  altBtn: {
    width: "100%",
    padding: "8px",
    borderRadius: "8px",
    border: "none",
    background: "linear-gradient(135deg, #16a34a, #4ade80)",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer"
  },
  recipeText: {
    fontSize: "12px",
    opacity: 0.9,
    color: "#000"
  },
  error: {
    color: "red",
    fontWeight: "bold"
  }
};

export default CityExplorer;
