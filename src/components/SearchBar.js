import React, { useState } from 'react';
import { FaSearch, FaMapMarkerAlt } from 'react-icons/fa';
import './SearchBar.css';

const SearchBar = ({ onSearch, onLocationClick, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchError, setSearchError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchError('Please enter a city name');
      return;
    }
    setSearchError('');
    onSearch(searchTerm);
  };

  const handleLocationSearch = () => {
    setSearchError('');
    onLocationClick();
  };

  return (
    <div className="search-container">
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            type="text"
            className={`search-input ${searchError ? 'is-invalid' : ''}`}
            placeholder="Enter city name..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (e.target.value.trim()) setSearchError('');
            }}
            disabled={loading}
          />
          {searchError && <div className="invalid-feedback">{searchError}</div>}
        </div>
        <button 
          type="submit" 
          className="search-button"
          disabled={loading}
        >
          <FaSearch className="button-icon" /> {loading ? 'Searching...' : 'Search'}
        </button>
        <button 
          type="button" 
          className="location-button"
          onClick={handleLocationSearch}
          disabled={loading}
        >
          <FaMapMarkerAlt className="button-icon" /> {loading ? 'Locating...' : 'Current Location'}
        </button>
      </form>
    </div>
  );
};

export default SearchBar; 