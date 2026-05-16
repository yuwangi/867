import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import InvitationForm from './components/InvitationForm';
import InvitationCard from './components/InvitationCard';

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-dark-bg bg-opacity-90 relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-blue blur-[150px] opacity-20 rounded-full"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-purple blur-[150px] opacity-20 rounded-full"></div>
      </div>

      <header className="p-6 border-b border-neon-blue border-opacity-30 backdrop-filter backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-tech text-neon-blue drop-shadow-lg tracking-widest hover:text-white transition-colors">
              CYBER<span className="text-white">INVITE</span> v1.0
            </Link>
        </div>
      </header>
      
      <main className="flex-grow p-4 container mx-auto flex justify-center items-center">
        {children}
      </main>

      <footer className="p-4 text-center text-gray-600 text-xs font-mono border-t border-dark-surface">
        系统状态: 在线 | 加密传输 | REACT v18 内核驱动
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
        <Layout>
            <Routes>
                <Route path="/" element={<InvitationForm />} />
                <Route path="/invite/:id" element={<InvitationCard />} />
            </Routes>
        </Layout>
    </BrowserRouter>
  );
}

export default App;
