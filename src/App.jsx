import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MainPage from './pages/MainPage';
import ModelHub from './pages/ModelHub';
import WebIDE from './pages/WebIDE';
import PaperViz from './pages/PaperViz';
import TrainingViz from './pages/TrainingViz';
import Portfolio from './pages/Portfolio';
import Competition from './pages/Competition';
import Education from './pages/Education';

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/models" element={<ModelHub />} />
          <Route path="/ide" element={<WebIDE />} />
          <Route path="/paper" element={<PaperViz />} />
          <Route path="/training" element={<TrainingViz />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/competition" element={<Competition />} />
          <Route path="/education" element={<Education />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
