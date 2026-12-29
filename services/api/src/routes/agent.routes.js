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


router.get("/jobs/:jobId", async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await agentQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const state = await job.getState();

    res.status(200).json({
      success: true,
      jobId: job.id,
      status: state,
      prompt: job.data.prompt,
      result: job.returnvalue?.result || null,
      error: job.failedReason || null,
    });
  } catch (error) {
    console.error("Job status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch job status",
    });
  }
});

export default router;