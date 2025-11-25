require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const port = 5000;

app.get("/send-alert", async (req, res) => {
  try {
    console.log("Attempting to fetch location...");

    // 1. Get Location (Free via ipinfo.io)
    const locResponse = await axios.get(
      process.env.LOCATION_API_URL || "https://ipinfo.io/json"
    );
    const locationData = locResponse.data.loc
      ? locResponse.data.loc.split(",")
      : [];

    const latitude = locationData[0];
    const longitude = locationData[1];

    if (!latitude || !longitude) {
      throw new Error("Could not detect location coordinates.");
    }

    // Create Google Maps Link
    const mapsLink = `http://maps.google.com/maps?q=${latitude},${longitude}`;
    console.log("Location found:", mapsLink);

    // 2. Send SMS via TextBee (Uses your Android Phone)
    console.log("Sending SMS via TextBee...");

    const textBeeUrl = `https://api.textbee.dev/api/v1/gateway/devices/${process.env.TEXTBEE_DEVICE_ID}/send-sms`;

    const smsPayload = {
      recipients: [process.env.EMERGENCY_CONTACT_NUMBER],
      message: `EMERGENCY ALERT! Sannidhi needs help. Live Location: ${mapsLink}`,
    };

    const smsOptions = {
      headers: {
        "x-api-key": process.env.TEXTBEE_API_KEY,
      },
    };

    // Send Request to TextBee
    const smsResponse = await axios.post(textBeeUrl, smsPayload, smsOptions);

    console.log("TextBee Response:", smsResponse.data);
    res.status(200).send("Alert sent successfully!");
  } catch (error) {
    console.error("Error:", error.message);
    if (error.response) {
      console.error("API Error Data:", error.response.data);
    }
    res.status(500).send("Failed to send alert.");
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
