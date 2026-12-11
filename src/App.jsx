// App.jsx — routes.  Wrap <App /> in nothing else; BrowserRouter lives here.
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Work from "./components/Work";
import Contact from "./components/Contact";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}