import dogIcon from "./assets/icons/dog.svg";
import "./App.css";

import TrackingPage from "./components/TrackingPage";

function App() {
  return (
    <>
      <nav className="nav">
        <h1>Who Let The Dogs Out?</h1>
        <img src={dogIcon} />
      </nav>

      <main className="main">
        <TrackingPage />
      </main>
    </>
  );
}

export default App;
