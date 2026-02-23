import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Weather from "./components/Weather";
import Population from "./components/Population";
import Water from "./components/Water";
import Recipe from "./components/Recipe";
import Education from "./components/education";
import Navbar from "./components/Navbar";


function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Weather />} />
        <Route path="/population" element={<Population />} />
        <Route path="/water" element={<Water />} />
        <Route path="/recipe" element={<Recipe />} />
        <Route path="/education" element={<Education />} />
      
      </Routes>
    </Router>
  );
}

export default App;
