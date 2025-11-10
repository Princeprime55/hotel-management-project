import React, { useState } from "react";
import { assets, cities } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const { getToken, axios, setSearchedCities } = useAppContext();
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onsearch = async (e) => {
    e.preventDefault();
    if (!destination.trim()) return alert("Please enter a destination");

    try {
      setLoading(true);

      // 1️⃣ Fetch hotels from backend
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/travel-hotels/search?district=${destination}`
      );
      const hotels = res.data;

      // 2️⃣ Save fetched hotels in context
      setSearchedCities(hotels);

      // 3️⃣ Optionally store search in user history
      try {
        await axios.post(
          "/api/user/store-recent-search",
          { recentSearchedCity: destination },
          { headers: { Authorization: `Bearer ${await getToken()}` } }
        );
      } catch (err) {
        console.warn("User not logged in — skipping recent search");
      }

      // 4️⃣ Navigate to /rooms page (with query param)
      navigate(`/rooms?destination=${encodeURIComponent(destination)}`);
    } catch (error) {
      console.error("Error fetching hotels:", error.message);
      alert("Failed to fetch hotels. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col items-start justify-center px-6 md:px-16 lg:px-24 xl:px-32 text-white bg-[url("/src/assets/heroImage.png")] bg-no-repeat bg-cover bg-center h-screen'>
      <p className="bg-[#49B9FF]/50 px-3.5 py-1 rounded-full mt-20">
        The Ultimate Hotel Experience
      </p>

      <h1 className="font-playfair text-2xl md:text-5xl md:text-[56px] md:leading-[56px] font-bold md:font-extrabold max-w-xl mt-4">
        Discover Your Perfect Gateway Journey
      </h1>

      <p className="max-w-130 mt-2 text-sm md:text-base">
        Unparalleled luxury and comfort await at the world's most exclusive hotels and resorts.
      </p>

      <form
        onSubmit={onsearch}
        className="bg-white text-gray-500 rounded-lg px-6 py-4 mt-4 flex flex-col md:flex-row max-md:items-start gap-4 max-md:mx-auto"
      >
        <div>
          <div className="flex items-center gap-2">
            <img src={assets.locationIcon} alt="" className="h-4" />
            <label htmlFor="destinationInput">Destination</label>
          </div>
          <input
            onChange={(e) => setDestination(e.target.value)}
            value={destination}
            list="destinations"
            id="destinationInput"
            type="text"
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
            placeholder="Type a city..."
            required
          />
          <datalist id="destinations">
            {cities.map((city, index) => (
              <option value={city} key={index} />
            ))}
          </datalist>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <img src={assets.calenderIcon} alt="" className="h-4" />
            <label htmlFor="checkIn">Check in</label>
          </div>
          <input
            id="checkIn"
            type="date"
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
          />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <img src={assets.calenderIcon} alt="" className="h-4" />
            <label htmlFor="checkOut">Check out</label>
          </div>
          <input
            id="checkOut"
            type="date"
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
          />
        </div>

        <div className="flex md:flex-col max-md:gap-2 max-md:items-center">
          <label htmlFor="guests">Guests</label>
          <input
            min={1}
            max={4}
            id="guests"
            type="number"
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none max-w-16"
            placeholder="0"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-1 rounded-md bg-black py-3 px-4 text-white my-auto cursor-pointer max-md:w-full max-md:py-1 disabled:opacity-50"
        >
          <img src={assets.searchIcon} alt="" className="h-4" />
          <span>{loading ? "Searching..." : "Search"}</span>
        </button>
      </form>
    </div>
  );
};

export default Hero;
