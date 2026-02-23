import React, { useState } from "react";
import axios from "axios";

const Water = () => {
  const [city, setCity] = useState("");
  const [water, setWater] = useState([]);

  const getWater = async () => {
    if (!city.trim()) return;

    const geo = await axios.get(
      "https://geocoding-api.open-meteo.com/v1/search",
      { params: { name: city, count: 1 } }
    );

    const { latitude, longitude } = geo.data.results[1];

    const query = `
      [out:json];
      (
        node["natural"="water"](around:15000,${latitude},${longitude});
        node["waterway"](around:15000,${latitude},${longitude});
        node["amenity"="drinking_water"](around:15000,${latitude},${longitude});
      );
      out body;
    `;

    const res = await axios.post(
      "https://overpass-api.de/api/interpreter",
      query,
      { headers: { "Content-Type": "text/plain" } }
    );

    setWater(res.data);
  };

  return (
    <div style={ui.card}>
      <h2>💧 Water Resources</h2>
      <input
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        style={ui.input}
      />
      <button onClick={getWater} style={ui.button}>
        Find Water
      </button>

      <ul>
        {water.map((w, i) => (
          <li key={i}>{w.tags?.name || "Water Source"}</li>
        ))}
      </ul>
    </div>
  );
};

const ui = {
  card: {
    width: "350px",
    margin: "40px auto",
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)"
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px"
  },
  button: {
    width: "100%",
    padding: "10px",
    background: "#0ea5e9",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  }
};

export default Water;
