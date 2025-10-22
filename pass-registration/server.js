import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const { PORT = 10000, SAI360_API_URL, SAI360_API_KEY } = process.env;

app.get("/health", (req, res) => res.send("Proxy running OK"));

app.post("/api/register", async (req, res) => {
  try {
    const payload = req.body;
    payload.date_submitted = new Date().toISOString().split("T")[0];

    const response = await fetch(SAI360_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "APIKey": SAI360_API_KEY,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.text();

    if (!response.ok) {
      console.error("SAI360 Error:", data);
      return res.status(response.status).json({ error: "SAI360 error", details: data });
    }

    res.status(200).json({ message: "Registration submitted successfully", details: data });
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

app.listen(PORT, () => console.log(`✅ Proxy running on port ${PORT}`));
