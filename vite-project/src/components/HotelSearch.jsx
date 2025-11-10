import { useState } from "react";

function HotelSearch() {
  const [city, setCity] = useState("");
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchHotels = async () => {
    if (!city) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/travel-hotels/search?district=${city}`
      );
      const data = await res.json();

      if (data.error) setError(data.error);
      else setHotels(data);
    } catch (err) {
      setError("Failed to fetch hotels");
    }

    setLoading(false);
  };

  return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold mb-4">Search Hotels by City</h1>

      <input
        className="border p-2 rounded w-64"
        placeholder="Enter city (e.g. Pune)"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <button
        onClick={searchHotels}
        className="ml-2 bg-blue-600 text-white px-4 py-2 rounded"
      >
        Search
      </button>

      {loading && <p className="mt-4 text-gray-500">Loading hotels...</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}

      <div className="grid grid-cols-3 gap-4 mt-6">
        {hotels.map((h, i) => (
          <div key={i} className="shadow-lg rounded-lg p-3 text-left">
            <img
              src={h.photo}
              alt={h.name}
              className="w-full h-48 object-cover rounded-md"
            />
            <h2 className="font-semibold mt-2">{h.name}</h2>
            <p className="text-sm text-gray-600">{h.address}</p>
            <p className="text-yellow-500">⭐ {h.rating}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HotelSearch;
