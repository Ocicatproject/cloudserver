const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.json());

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://claw-airdrop.netlify.app",
    "https://clawtap.vercel.app",
    "https://testclaw-omega.vercel.app"
  ],
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
}));

// MongoDB connection URI
const uri = `mongodb+srv://${process.env.USER}:${process.env.PASSWORD}@cluster0.l3gps8k.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
// Create a MongoClient
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    console.log("✅ Successfully connected to MongoDB!");

      // Database & Collection
    const db = client.db("myDatabase");
    const usersCollection = db.collection("users");


        // Root route
    app.get("/", (req, res) => {
      res.send("🚀 Server & MongoDB Running Successfully");
    });


     // Add a user
    app.post("/users", async (req, res) => {
      try {
        const newUser = req.body;
        console.log("Received user:", newUser);
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Failed to add user" });
      }
    });

  
   

    // Get all users
    app.get("/users", async (req, res) => {
      try {
        const users = await usersCollection.find().toArray();
        res.send(users);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Failed to fetch users" });
      }
    });




 // PATCH: update user (balance and/or wallet)
app.patch("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { balance, wallet } = req.body;

  if (balance === undefined && !wallet)
    return res.status(400).json({ error: "Balance or Wallet required" });

  try {
    const updateData = {};
    if (balance !== undefined) updateData.balance = balance;
    if (wallet) updateData.wallet = wallet;

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result.value) return res.status(404).json({ error: "User not found" });

    res.json(result.value);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



// GET single user (email / wallet-only / wallet+name)
app.get("/users/single", async (req, res) => {
  const { email, wallet, name } = req.query;

  if (!email && !wallet) return res.status(400).json({ error: "Email or Wallet required" });

  try {
    let query = {};
    if (email) query = { email };
    else query = name ? { wallet, name } : { wallet };

    const user = await usersCollection.findOne(query);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



app.patch("/users/update-other/:id", async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  if (!updateData || Object.keys(updateData).length === 0)
    return res.status(400).json({ error: "No fields to update" });

  try {
    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result.value) return res.status(404).json({ error: "User not found" });

    res.json(result.value);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Server error" });
  }
});




  } catch (error) {
    console.error("❌ MongoDB Connection Failed!", error);
  }

  // API Route
  app.get('/', (req, res) => {
    res.send("🚀 Server is running!");
  });

  // Start Server
  app.listen(port, () => {
    console.log(`🚀 Server is running on port ${port}`);
  });
}

run();
