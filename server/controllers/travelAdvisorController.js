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
      url: "https://travel-advisor.p.rapidapi.com/locations/search",
      params: {
        query: district,
        limit: "10",
        offset: "0",
        units: "km",
        location_id: "1",
        currency: "USD",
        sort: "relevance",
        lang: "en_US",
      },
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": process.env.RAPIDAPI_HOST,
      },
    };

    const response = await axios.request(options);
    const data = response.data?.data || [];

    const hotels = data
      .filter((item) => item.result_type === "lodging")
      .map((item) => ({
        name: item.result_object?.name || "Unnamed Hotel",
        address: item.result_object?.address || "Address not available",
        rating: item.result_object?.rating || "N/A",
        photo:
          item.result_object?.photo?.images?.medium?.url ||
          "https://upload.wikimedia.org/wikipedia/commons/6/65/No-Image-Placeholder.svg",
      }));

    if (!hotels.length) {
      return res
        .status(200)
        .json({ message: "No hotels found for this district", hotels: [] });
    }

    res.status(200).json({ district, hotels });
  } catch (error) {
    console.error(
      "❌ Error fetching hotels:",
      error.response?.data || error.message
    );
    res.status(500).json({
      error: "Server error",
      message: error.response?.data || error.message,
    });
  }
};
