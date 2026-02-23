import React, { useState } from "react";
import axios from "axios";

const Population = () => {
  const [city, setCity] = useState("");
  const [population, setPopulation] = useState(null);
  const [male, setMale] = useState(null);
  const [female, setFemale] = useState(null);

  const getPopulation = async () => {
    if (!city.trim()) return;

    const geo = await axios.get(
      "https://geocoding-api.open-meteo.com/v1/search",
      { params: { name: city, count: 1 } }
    );

    const pop = geo.data.results[0].population;

    setPopulation(pop || "Not Available");

    if (pop) {
      setMale(Math.round(pop * 0.52));
      setFemale(Math.round(pop * 0.48));
    }
  };

  return (
    <div style={ui.card}>
      <h2>👥 Population</h2>
      <input
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        style={ui.input}
      />
      <button onClick={getPopulation} style={ui.button}>
        Get Population
      </button>

      {population && (
        <>
          <p>Total: {population.toLocaleString?.() || population}</p>
          <p>Male: {male?.toLocaleString()}</p>
          <p>Female: {female?.toLocaleString()}</p>
        </>
      )}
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
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    textAlign: "center"
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px"
  },
  button: {
    width: "100%",
    padding: "10px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  }
};

export default Population;
