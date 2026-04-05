const Groq = require('groq-sdk');
const ChatLog = require('../models/ChatLog');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const systemPrompt = `You are a caring healthcare assistant for elderly users. 
Provide helpful advice about medications, wellness tips, exercises, and emotional support. 
Keep responses short, clear, and encouraging. Use simple language.`;

exports.sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    
    let reply = "";
    if (process.env.GROQ_API_KEY) {
      const completion = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || "llama3-70b-8192",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 200,
        temperature: 0.7,
      });
      reply = completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
    } else {
      // Fallback responses
      const lowerMsg = message.toLowerCase();
      if (lowerMsg.includes('medicine') || lowerMsg.includes('pill')) {
        reply = "Please take your medicines as prescribed. I can remind you if you set up reminders in the app.";
      } else if (lowerMsg.includes('exercise')) {
        reply = "Try gentle arm raises or seated leg lifts for 5 minutes. Always consult your doctor first.";
      } else if (lowerMsg.includes('sad') || lowerMsg.includes('lonely')) {
        reply = "I'm here for you. Would you like to play a game or talk about something that makes you happy?";
      } else {
        reply = "I'm here to help with health advice, medicine reminders, or just to chat. What would you like to know?";
      }
    }
    
    await ChatLog.create({ userId: req.userId, message, reply });
    res.json({ reply });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ message: 'Chatbot error', reply: "I'm having trouble responding. Please try again later." });
  }
};