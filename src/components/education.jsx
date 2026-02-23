import React, { useState } from "react";
import axios from "axios";
import "../components/styles.css";

const Education = () => {
    const [city, setCity] = useState("");
    const [institutions, setInstitutions] = useState([]);
    const [error, setError] = useState("");

    const fetchEducation = async () => {
        if (!city.trim()) {
            setError("Enter a city name");
            setInstitutions([]);
            return;
        }

        try {
            setError("");

            // Geocoding
            const geoRes = await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                { params: { name: city, count: 1 } }
            );

            if (!geoRes.data.results?.length) {
                throw new Error("City not found");
            }

            const { latitude, longitude } = geoRes.data.results[0];

            // Educational Institutions
            const eduQuery = `
                [out:json];
                (
                  node["amenity"="school"](around:10000,${latitude},${longitude});
                  node["amenity"="college"](around:10000,${latitude},${longitude});
                  node["amenity"="university"](around:10000,${latitude},${longitude});                  way["amenity"="school"](around:10000,${latitude},${longitude});
                  way["amenity"="college"](around:10000,${latitude},${longitude});
                  way["amenity"="university"](around:10000,${latitude},${longitude});
                  relation["amenity"="school"](around:10000,${latitude},${longitude});
                  relation["amenity"="college"](around:10000,${latitude},${longitude});
                  relation["amenity"="university"](around:10000,${latitude},${longitude});                );
                out tags;
            `;

            const eduRes = await axios.post(
                "https://overpass-api.de/api/interpreter",
                eduQuery,
                { headers: { "Content-Type": "text/plain" } }
            );

            setInstitutions(
                eduRes.data.elements
                    .map(el => el.tags?.name)
                    .filter(Boolean)
            );

        } catch (err) {
            setInstitutions([]);
            setError("Invalid city or API error");
        }
    };

    return (
        <div>
            <br />

            <input
                type="text"
                placeholder="Enter city name"
                value={city}
                onChange={(e) => setCity(e.target.value)}
            />

            <button onClick={fetchEducation}>
                Get Institutions
            </button>

            <br /><br />

            {institutions.length > 0 && (
                <>
                    <h3>Educational Institutions near: {city}</h3>
                    <ul>
                        {institutions.slice(0, 10).map((name, i) => (
                            <li key={i}>{name}</li>
                        ))}
                    </ul>
                </>
            )}

            {error && <h2 style={{ color: "red" }}>{error}</h2>}
        </div>
    );
};

export default Education;