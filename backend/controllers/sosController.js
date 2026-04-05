const User = require('../models/User');
const { sendSMS } = require('../utils/smsService');
const { sendPushNotification } = require('../utils/pushService');

exports.triggerSOS = async (req, res) => {
  try {
    const { location } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const locationText = location ? ` Location: ${location.lat}, ${location.lng}` : ' Location not available';
    const alertMessage = `EMERGENCY SOS from ${user.name}. Please check on them immediately.${locationText}`;
    
    // Send to caretaker phone if available
    if (user.caretakerPhone) {
      await sendSMS(user.caretakerPhone, alertMessage);
    }
    
    // Send push notification to caretaker email if registered as caretaker
    if (user.caretakerEmail) {
      const caretakerUser = await User.findOne({ email: user.caretakerEmail, role: 'caretaker' });
      if (caretakerUser) {
        await sendPushNotification(caretakerUser._id, 'SOS Alert', alertMessage);
      }
    }
    
    res.json({ message: 'SOS alert sent successfully' });
  } catch (error) {
    console.error('SOS error:', error);
    res.status(500).json({ message: error.message });
  }
};