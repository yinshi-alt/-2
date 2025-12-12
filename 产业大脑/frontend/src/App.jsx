import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Workbench from './components/Workbench'
import FeedbackSystem from './components/FeedbackSystem'
import './styles/global.css'
const App = () => {
  return (
    <div className="page-container">
      <div className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/workbench" element={<Workbench />} />
        </Routes>
      </div>
      <FeedbackSystem />
    </div>
  )
}

export default App