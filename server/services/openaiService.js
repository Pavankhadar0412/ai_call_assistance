const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate AI response for advanced conversation
const generateResponse = async (userMessage, context = '') => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an AI assistant for a survey call system. ${context}`
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
};

// Analyze survey interest area
const analyzeInterest = async (interestArea) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an AI assistant that analyzes survey responses. Provide a brief summary of the interest area in one sentence.'
        },
        {
          role: 'user',
          content: `Analyze this interest area: ${interestArea}`
        }
      ],
      max_tokens: 50,
      temperature: 0.5
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    throw error;
  }
};

module.exports = {
  generateResponse,
  analyzeInterest
};
