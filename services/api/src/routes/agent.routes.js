import { Router } from "express";
import agentQueue from "../queues/agent.queue.js";

const router = Router();

router.post("/jobs", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    const job = await agentQueue.add("run-agent", {
      prompt,
    });

    res.status(202).json({
      success: true,
      message: "Agent job added to queue",
      jobId: job.id,
    });
  } catch (error) {
    console.error("Queue error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add job",
    });
  }
});

export default router;