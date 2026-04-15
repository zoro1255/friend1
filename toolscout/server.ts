import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // In-memory data for reviews (simulating a database)
  let reviews: any[] = [];

  let toolReviews: Record<number, any[]> = {};

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/reviews/global", (req, res) => {
    // Sort by rating (highest first)
    const sortedReviews = [...reviews].sort((a, b) => b.rating - a.rating);
    res.json(sortedReviews);
  });

  app.post("/api/reviews/global", (req, res) => {
    const newReview = {
      id: reviews.length + 1,
      ...req.body,
      date: new Date().toISOString()
    };
    reviews.push(newReview);
    res.status(201).json(newReview);
  });

  app.get("/api/reviews/tool/:toolId", (req, res) => {
    const toolId = parseInt(req.params.toolId);
    res.json(toolReviews[toolId] || []);
  });

  app.post("/api/reviews/tool/:toolId", (req, res) => {
    const toolId = parseInt(req.params.toolId);
    const newReview = {
      id: (toolReviews[toolId]?.length || 0) + 1,
      ...req.body,
      date: new Date().toISOString()
    };
    if (!toolReviews[toolId]) toolReviews[toolId] = [];
    toolReviews[toolId].push(newReview);
    res.status(201).json(newReview);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
