import React, { useState } from "react";
import axios from "axios";
import "../components/styles.css";

function WaterResources() {
    const [city, setCity] = useState("");
    const [waterResources, setWaterResources] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const RADIUS = 15000; // 15km radius for better city coverage

    const fetchWaterResources = async () => {
        if (!city.trim()) {
            setError("Enter a city name");
            setWaterResources([]);
            return;
        }

        setError("");
        setLoading(true);
        setWaterResources([]);

        try {
            // 1. Geocoding
            const geoRes = await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                { params: { name: city, count: 1 }, timeout: 10000 }
            );

            if (!geoRes.data.results?.length) {
                throw new Error("CITY_NOT_FOUND");
            }

            const { latitude, longitude } = geoRes.data.results[0];

            // 2. Overpass Query
            // Fetch all water bodies, then filter client-side
            const query = `
                [out:json][timeout:45];
                (
                  node["natural"="water"](around:${RADIUS},${latitude},${longitude});
                  way["natural"="water"](around:${RADIUS},${latitude},${longitude});
                  relation["natural"="water"](around:${RADIUS},${latitude},${longitude});
                  way["waterway"="river"](around:${RADIUS},${latitude},${longitude});
                  way["waterway"="canal"](around:${RADIUS},${latitude},${longitude});
                  way["waterway"="dam"](around:${RADIUS},${latitude},${longitude});
                  relation["waterway"="river"](around:${RADIUS},${latitude},${longitude});
                );
                out tags;
            `;

            const waterRes = await axios.post(
                "https://overpass-api.de/api/interpreter",
                query,
                {
                    headers: { "Content-Type": "text/plain" },
                    timeout: 50000 // Increased timeout
                }
            );

            const formatted = waterRes.data.elements.map((el) => {
                const name = el.tags?.name || "Unnamed Water Body";
                const type = el.tags?.waterway || el.tags?.natural || "water";
                return { name, type, isNamed: !!el.tags?.name };
            });

            // Remove duplicates
            const unique = formatted.filter(
                (item, index, self) =>
                    index === self.findIndex(
                        (t) => t.name === item.name && t.type === item.type
                    )
            );

            // Prioritize named items
            const namedItems = unique.filter(i => i.isNamed).sort((a, b) => a.name.localeCompare(b.name));
            const unnamedItems = unique.filter(i => !i.isNamed);

            let finalResults = [];
            if (namedItems.length > 0) {
                finalResults = namedItems;
            } else if (unnamedItems.length > 0) {
                // If no named items, show some unnamed ones
                finalResults = unnamedItems.slice(0, 10); // Limit unnamed results
                setError("No specifically named water bodies found. Showing nearby unnamed features.");
            } else {
                setError("No water resources found within 15 km.");
            }

            setWaterResources(finalResults);

        } catch (err) {
            if (err.message === "CITY_NOT_FOUND") {
                setError("City not found");
            } else {
                console.error(err);
                setError("Water data service unavailable (timeout or error). Try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="water-container">
            <div className="head">
                <h3>Water Resources Finder</h3>
            </div>

            <input
                type="text"
                placeholder="Enter city name"
                value={city}
                disabled={loading}
                onChange={(e) => setCity(e.target.value)}
            />

            <button onClick={fetchWaterResources} disabled={loading}>
                {loading ? "Searching..." : "Find Water Resources"}
            </button>

            {error && <p className="error">{error}</p>}

            {waterResources.length > 0 && (
                <>
                    <h3>Water Resources near {city}</h3>
                    <ul className="water-list">
                        {waterResources.map((res, i) => (
                            <li key={i} className="water-item">
                                <strong>{res.name}</strong>
                                <span className="type">({res.type})</span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}

export default WaterResources;