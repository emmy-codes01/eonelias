// App.jsx — routes + global page loader
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import PageLoader from "./PageLoader";
import MatureLoader from "./MatureLoader";
import RecordStage from "./RecordStage";
import Home from "./components/Home";
import Work from "./components/Work";
import Contact from "./components/Contact";

// TEMPORARY: true = only the mobile dock is shown (for screen recordings). Set to false to restore the whole site.
const RECORD_MODE = false;

export default function App() {
  return (
    <BrowserRouter>
      {RECORD_MODE ? (
        <RecordStage />
      ) : (
        <>
          <MatureLoader />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </>
      )}
    </BrowserRouter>
  );
}