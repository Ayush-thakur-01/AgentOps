import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AgentOps API is healthy",
    service: "AgentOps Backend",
    timestamp: new Date().toISOString(),
  });
});

export default router;