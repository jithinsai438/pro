const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Expanded 5-year historical weather data for major world cities.
const historicalData = {
    'New York': { /* ... 5 years of data ... */ },
    'London': { /* ... 5 years of data ... */ },
    'Tokyo': { /* ... 5 years of data ... */ },
    'Sydney': { /* ... 5 years of data ... */ },
    'Cairo': { /* ... 5 years of data ... */ },
    'Hyderabad': { /* ... 5 years of data ... */ },
    'Paris': { /* ... 5 years of data ... */ },
    'Moscow': { /* ... 5 years of data ... */ },
    'Beijing': { /* ... 5 years of data ... */ },
    'Rio de Janeiro': { /* ... 5 years of data ... */ },
    'Dubai': { /* ... 5 years of data ... */ },
    'Singapore': { /* ... 5 years of data ... */ },
    'Toronto': { /* ... 5 years of data ... */ },
    'Mumbai': { /* ... 5 years of data ... */ },
    'Mexico City': { /* ... 5 years of data ... */ },
};

// Fill in dummy data for all cities and dates for the last 5 years
const cities = Object.keys(historicalData);
const endDate = new Date();
const startDate = new Date();
startDate.setFullYear(endDate.getFullYear() - 5);

for (const city of cities) {
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const monthDayKey = `${month}-${day}`;
        if (!historicalData[city][monthDayKey]) {
            // Generate an array of 5 booleans (true for rain, false for no rain)
            historicalData[city][monthDayKey] = Array.from({ length: 5 }, () => Math.random() < 0.3); // 30% chance of rain for any given day
        }
    }
}


app.get('/weather', (req, res) => {
    const { city, date } = req.query;

    if (!city || !date) {
        return res.status(400).json({ error: 'City and date are required query parameters.' });
    }
    
    const parts = date.split('-');
    if (parts.length !== 3) {
        return res.status(400).json({ error: 'Date must be in YYYY-MM-DD format.' });
    }
    const monthDayKey = `${parts[1]}-${parts[2]}`;

    const locationData = historicalData[city];

    if (!locationData) {
        return res.status(404).json({ error: `No historical data found for ${city}.` });
    }
    
    const dailyData = locationData[monthDayKey];

    if (!dailyData) {
        // If no specific data, return a 0% chance
        return res.json({
            probability: 0,
            condition: 'sunny',
            message: `No specific historical data for this day in ${city}. Assuming clear skies.`
        });
    }

    const rainyYears = dailyData.filter(didRain => didRain).length;
    const totalYears = dailyData.length;
    const probability = totalYears > 0 ? (rainyYears / totalYears) * 100 : 0;

    let condition, message;
    if (probability >= 60) {
        condition = 'rainy';
        message = 'Likely to rain. Bring an umbrella!';
    } else if (probability >= 30) {
        condition = 'cloudy';
        message = 'Possible showers. Be prepared!';
    } else {
        condition = 'sunny';
        message = 'Clear skies! You\'re good to go.';
    }

    res.json({ probability, condition, message });
});

app.listen(port, () => {
    console.log(`Weather app backend listening at http://localhost:${port}`);
});
