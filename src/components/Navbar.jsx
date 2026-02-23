import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <div style={styles.nav}>
      <h3 style={styles.title}>City Information System</h3>
      <div>
        <Link to="/" style={styles.link}>Weather</Link>
        <Link to="/population" style={styles.link}>Population</Link>
        <Link to="/water" style={styles.link}>Water</Link>
        <Link to="/recipe" style={styles.link}>Recipe</Link>
        <Link to="/education" style={styles.link}>Education</Link>
      </div>
    </div>
  );
};

const styles = {
  nav: {
    padding: "15px 25px",
    background: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
  },
  title: {
    margin: 0,
    color: "#000"
  },
  link: {
    marginLeft: "15px",
    textDecoration: "none",
    color: "#2563eb",
    fontWeight: "bold"
  }
};

export default Navbar;
