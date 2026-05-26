const axios = require('axios');
require('dotenv').config();

const SEMAPHORE_API_URL = 'https://api.semaphore.co/api/v4/messages';

/**
 * Send SMS using Semaphore API
 * @param {string} number - Recipient mobile number
 * @param {string} message - Message body
 * @returns {Promise<Object>} - API response
 */
const sendSMS = async (number, message) => {
  if (process.env.NODE_ENV === 'test' || !process.env.SMS_API_KEY) {
    console.log(`[SMS STUB] To: ${number}, Message: ${message}`);
    return { status: 'success', stub: true };
  }

  try {
    const response = await axios.post(SEMAPHORE_API_URL, {
      apikey: process.env.SMS_API_KEY,
      number: number,
      message: message,
    });
    return response.data;
  } catch (error) {
    console.error('Semaphore API error:', error.response ? error.response.data : error.message);
    throw new Error('Failed to send SMS');
  }
};

module.exports = {
  sendSMS,
};
