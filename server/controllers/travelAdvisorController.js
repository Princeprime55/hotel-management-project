import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const getHotelsByDistrict = async (req, res) => {
  const district = req.query.district;

  if (!district) {
    return res.status(400).json({ error: "Missing district query parameter" });
  }

  try {
    console.log(`🔍 Fetching hotels for: ${district}`);

    const options = {
      method: "GET",
      url: "https://travel-advisor.p.rapidapi.com/locations/v2/auto-complete",
      params: {
        query: district,
        lang: "en_US",
        units: "km"
      },
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": process.env.RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);

    // Extract hotel results
    const hotels = response.data?.data?.Typeahead_autocomplete?.results || [];

    const hotelList = hotels
      .filter(item => item.detailsV2?.placeType === "HOTEL")
      .map(item => ({
        name: item.detailsV2.names.name,
        location: item.detailsV2.names.location,
        geo: item.detailsV2.geo,
        image: item.detailsV2.cardPhoto?.sizes?.url_template?.replace("{width}", "400")?.replace("{height}", "300") || null
      }));

    res.json({ district, hotels: hotelList });
  } catch (error) {
    console.error("❌ Error fetching hotels:", error.message);
    res.status(500).json({
      error: "Server error",
      message: error.message
    });
  }
};
