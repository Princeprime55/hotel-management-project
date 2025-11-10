import axios from "axios";
import HotelCache from "../models/HotelCache.js";

export const getHotelsByDistrict = async (req, res) => {
  const { district } = req.query;
  if (!district) return res.status(400).json({ error: "District name required" });

  try {
    const cityName = district.trim().toLowerCase();

    // 1️⃣ Check cache
    const cached = await HotelCache.findOne({ district: cityName });
    if (cached) {
      console.log(`✅ Cache hit for ${cityName}`);
      return res.json(cached.hotels);
    }

    console.log(`⚙️ Cache miss for ${cityName}, validating city...`);

    // 2️⃣ Try Geoapify (city validation)
    let lat = null;
    let lon = null;

    try {
      const geoResp = await axios.get("https://api.geoapify.com/v1/geocode/search", {
        params: { text: district, apiKey: process.env.GEOAPIFY_KEY },
      });

      if (geoResp.data.features && geoResp.data.features.length > 0) {
        lat = geoResp.data.features[0].properties.lat;
        lon = geoResp.data.features[0].properties.lon;
      } else {
        console.warn(`⚠️ Geoapify: city not found, will continue with text search.`);
      }
    } catch (geoErr) {
      console.warn("⚠️ Geoapify request failed, continuing anyway:", geoErr.message);
    }

    // 3️⃣ Fetch hotels from Worldwide Hotels API
    const options = {
      method: "POST",
      url: "https://worldwide-hotels.p.rapidapi.com/search",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
        "X-RapidAPI-Host": process.env.RAPIDAPI_HOST,
      },
      data: new URLSearchParams({
        query: district, // Use city name directly
        page: "1",
        language: "en_US",
        currency: "USD",
      }),
    };

    const response = await axios.request(options);

    const hotels = (response.data.data || [])
      .filter((h) => h.hotel_name && (h.image || h.thumbnail))
      .map((h) => ({
        name: h.hotel_name,
        address: h.address || "Not available",
        rating: h.star_rating || "N/A",
        photo: h.image || h.thumbnail || "",
      }));

    if (!hotels.length) {
      console.warn(`⚠️ No hotels found for ${cityName}`);
    }

    // 4️⃣ Save to MongoDB cache
    await HotelCache.create({
      district: cityName,
      hotels,
      lastUpdated: new Date(),
    });

    console.log(`✅ Stored ${hotels.length} hotels for ${cityName}`);
    res.json(hotels);
  } catch (err) {
    console.error("❌ Error fetching hotels:");
    console.error("Message:", err.message);
    if (err.response) {
      console.error("Status:", err.response.status);
      console.error("Data:", err.response.data);
    } else {
      console.error("Full Error Object:", err);
    }

    res.status(500).json({ error: "Server error", message: err.message });
  }
};
