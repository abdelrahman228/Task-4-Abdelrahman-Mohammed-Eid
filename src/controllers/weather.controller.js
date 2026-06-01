const axios = require('axios');

const getCoordinates = async (city) => {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: {
            name: city,
            count: 1,
            language: 'en',
            format: 'json'
        }
    });

    const results = response.data.results;
    if (!results || results.length === 0) return null;

    const { latitude, longitude, name, country } = results[0];
    return { latitude, longitude, name, country };
};

const getWeather = async (req, res) => {
    const { city } = req.params;

    try {
        const location = await getCoordinates(city);

        if (!location) {
            return res.status(404).json({
                success: false,
                message: `City "${city}" not found`
            });
        }

        const weatherResponse = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: location.latitude,
                longitude: location.longitude,
                current: 'temperature_2m,relative_humidity_2m,weathercode,windspeed_10m',
                timezone: 'auto'
            }
        });

        const current = weatherResponse.data.current;

        res.status(200).json({
            success: true,
            data: {
                city: location.name,
                country: location.country,
                temperature: `${current.temperature_2m}°C`,
                humidity: `${current.relative_humidity_2m}%`,
                windSpeed: `${current.windspeed_10m} km/h`,
                fetchedAt: current.time
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch weather data',
            error: error.message
        });
    }
};

module.exports = { getWeather };