import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import traiLogo from '../assets/trai-logo.png'; // Adjust path as needed

const HomePage = () => {
  const navigate = useNavigate();
  const [showLoginOptions, setShowLoginOptions] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-300 font-sans text-gray-800">
      
      {/* Navbar */}
      <nav className="bg-white shadow-lg p-4 flex items-center justify-between z-50 w-full fixed top-0">
        <div className="flex items-center">
          <img src={traiLogo} alt="TRAI Logo" className="h-12 mr-4" />
          <h1 className="text-2xl font-extrabold text-blue-900 tracking-wide">Document Management System</h1>
        </div>
        
      </nav>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center p-8 pt-24 min-h-screen">
        <div className="text-center mb-12 bg-white bg-opacity-80 p-10 rounded-xl shadow-2xl backdrop-filter backdrop-blur-sm max-w-4xl">
          <h2 className="text-5xl font-extrabold text-blue-900 mb-6 drop-shadow-lg">Welcome to the TRAI </h2>
          
          <h3 className="text-2xl font-bold text-gray-700 mb-4 mt-8">About the Document Management System</h3>
          <p className="text-lg text-gray-600 leading-relaxed">
            This Document Management System is designed to streamline the handling and processing of official documents for the Telecom Regulatory Authority of India (TRAI). 
          </p>

          <h3 className="text-2xl font-bold text-gray-700 mb-4 mt-8">About TRAI</h3>
          <p className="text-lg text-gray-600 leading-relaxed">
            The Telecom Regulatory Authority of India (TRAI) was established to regulate the telecommunications sector in India. Its mission is to create and nurture conditions for fair competition and to promote the growth of the telecom sector. 
          </p>

          <div className="relative mt-8 inline-block">
            <button
              onClick={() => setShowLoginOptions(!showLoginOptions)}
              className="px-8 py-4 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition duration-300 shadow-lg font-semibold text-lg"
            >
              Login
            </button>
            {showLoginOptions && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 bg-white rounded-lg shadow-xl overflow-hidden z-10 animate-fade-in-down">
                <button
                  onClick={() => navigate('/login-secretary')}
                  className="w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 transition"
                >
                  Admin Login
                </button>
                <button
                  onClick={() => navigate('/login-division')}
                  className="w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 transition"
                >
                  Division Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
