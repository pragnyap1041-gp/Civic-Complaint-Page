const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.handler = async (event) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Server configuration error: API key not found.' }),
        };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { text } = JSON.parse(event.body);

    const prompt = `Classify the following civic complaint into one of these categories:
    1. Public Works (e.g., roads, streetlights, potholes)
    2. Sanitation (e.g., trash, recycling, waste)
    3. Parks & Recreation (e.g., parks, playgrounds, public spaces)
    4. Public Safety (e.g., non-emergency police issues, city ordinance violations)

    Then, suggest the most relevant city department to handle it.

    Format the response as a single JSON object with 'category' and 'department' keys.

    Complaint: "${text}"`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonResponse = JSON.parse(response.text());

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(jsonResponse),
        };
    } catch (error) {
        console.error('Error with Gemini API:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to process complaint with AI.' }),
        };
    }
};
