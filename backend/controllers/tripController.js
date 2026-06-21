const Trip = require('../models/Trip');

// Exponential Backoff Retry logic for external API resilience
async function fetchWithRetry(url, options, retries = 5, delay = 1000) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            if (response.status === 429 && retries > 0) {
                console.warn(`Rate limited (429). Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                return fetchWithRetry(url, options, retries - 1, delay * 2);
            }
            throw new Error(`External API Error: Status Code ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        if (retries > 0) {
            console.warn(`Request failed. Retrying in ${delay}ms. Error: ${error.message}`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return fetchWithRetry(url, options, retries - 1, delay * 2);
        }
        throw error;
    }
}

exports.generateNewTrip = async (req, res) => {
    const { destination, durationDays, budgetTier, interests } = req.body;
    const userId = req.user.id;

    const prompt = `
    Create a highly specific, realistic travel plan for a ${durationDays}-day trip to ${destination}.
    Budget Tier preference: ${budgetTier}. Traveler Interests: ${interests.join(', ')}.

    CRITICAL REQUIREMENT: Return ONLY a raw JSON object matching the exact schema definition below. 
    Do not wrap the response in markdown code blocks like \`\`\`json. No trailing commas, no extra text.

    Schema Structure:
    {
      "itinerary": [
        {
          "dayNumber": 1,
          "activities": [
            { "title": "Activity Name", "description": "Engaging activity details matching context", "estimatedCostUSD": 25, "timeOfDay": "Morning" }
          ]
        }
      ],
      "hotels": [
        { "name": "Recommended Accommodation", "tier": "${budgetTier}", "estimatedCostNightUSD": 90, "rating": "4.4/5" }
      ],
      "estimatedBudget": {
        "transport": 100,
        "accommodation": 250,
        "food": 120,
        "activities": 80,
        "total": 550
      },
      "packingList": [
        { "item": "Passport & Essential Travel Documents", "category": "Documents", "isPacked": false },
        { "item": "Climate Appropriate Attire", "category": "Clothing", "isPacked": false },
        { "item": "Universal Adapter & Tech Gear", "category": "Gear", "isPacked": false }
      ]
    }
  `;

    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const data = await fetchWithRetry(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });

        const parsedResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!parsedResponseText) throw new Error("Generated data stream returned empty.");

        let cleanText = parsedResponseText.trim();
        if (cleanText.startsWith('```')) {
            cleanText = cleanText.replace(/^```json\s*/i, '') // Removes opening ```json
                               .replace(/^```\s*/, '')      // Removes opening ```
                               .replace(/\s*```$/, '')      // Removes closing ```
                               .trim();
        }

        const cleanResult = JSON.parse(cleanText);

        const allowedCategories = ['Documents', 'Clothing', 'Gear', 'Footwear', 'Personal Care', 'Health', 'Other'];

        if (cleanResult.packingList && Array.isArray(cleanResult.packingList)) {
          cleanResult.packingList = cleanResult.packingList.map(item => ({
            ...item,
            category: allowedCategories.includes(item.category) ? item.category : 'Other'
          }));
        }

        const newTrip = new Trip({
            userId,
            destination,
            durationDays,
            budgetTier,
            interests,
            itinerary: cleanResult.itinerary,
            hotels: cleanResult.hotels,
            estimatedBudget: cleanResult.estimatedBudget,
            packingList: cleanResult.packingList
        });

        const savedTrip = await newTrip.save();
        return res.status(201).json(savedTrip);

    } catch (error) {
        console.error("Critical AI Generation Breakdown:", error);
        return res.status(500).json({ message: "Engine Failure: Unable to parse and compile itinerary data records." });
    }
};

exports.getUserTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
        return res.status(200).json(trips);
    } catch (error) {
        return res.status(500).json({ message: "Database Error querying profile records." });
    }
};

exports.updateTripDetails = async (req, res) => {
    try {
        const updatedTrip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true }
        );
        if (!updatedTrip) return res.status(404).json({ message: "Trip ledger enclave not found or unauthorized access attempt." });
        return res.status(200).json(updatedTrip);
    } catch (error) {
        return res.status(500).json({ message: "Failed to modify structural dynamic parameters." });
    }
};