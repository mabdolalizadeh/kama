import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Schools from "./pages/Schools";
import SchoolProfile from "./pages/SchoolProfile";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/schools" element={<Schools />} />
      <Route path="/schools/:slug" element={<SchoolProfile />} />
    </Routes>
  )
}
