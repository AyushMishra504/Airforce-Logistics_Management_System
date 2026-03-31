import { useState } from "react";
import AircraftPage from "./pages/AircraftPage";
import PersonnelPage from "./pages/PersonnelPage";
import SquadronPage from "./pages/SquadronPage";
import MaintenancePage from "./pages/MaintenancePage";
import RunwayPage from "./pages/RunwayPage";

const NAV_ITEMS = [
  { id: "aircraft", label: "Aircraft", icon: "✈️" },
  { id: "personnel", label: "Personnel", icon: "👨‍✈️" },
  { id: "squadrons", label: "Squadrons", icon: "🛡️" },
  { id: "maintenance", label: "Maintenance", icon: "🔧" },
  { id: "runway", label: "Runway Schedule", icon: "🛬" },
];

function App() {
  const [activePage, setActivePage] = useState("aircraft");

  const renderPage = () => {
    switch (activePage) {
      case "aircraft":
        return <AircraftPage />;
      case "personnel":
        return <PersonnelPage />;
      case "squadrons":
        return <SquadronPage />;
      case "maintenance":
        return <MaintenancePage />;
      case "runway":
        return <RunwayPage />;
      default:
        return <AircraftPage />;
    }
  };

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>🇮🇳 IAF Logistics</h1>
          <div className="subtitle">Military Database System</div>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="main-content">{renderPage()}</main>
    </>
  );
}

export default App;
