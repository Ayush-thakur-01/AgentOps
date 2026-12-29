
import { Router } from "express";
import { randomUUID } from "node:crypto";
import agentQueue from "../queues/agent.queue.js";
import prisma from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// Create an AI job
router.post("/jobs", authMiddleware, async (req, res) => {
  let queueJobId;

  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid prompt is required",
      });
    }

    queueJobId = randomUUID();

    // Save job in PostgreSQL first
    const agentJob = await prisma.agentJob.create({
      data: {
        queueJobId,
        prompt: prompt.trim(),
        userId: req.user.id,
        status: "PENDING",
      },
    });

    try {
     await agentQueue.add(
  "run-agent",
  { prompt: prompt.trim() },
  {
    jobId: queueJobId,
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: false,
    removeOnFail: false,
  }
);
    } catch (queueError) {
      await prisma.agentJob.update({
        where: { id: agentJob.id },
        data: {
          status: "FAILED",
          error: queueError.message,
          completedAt: new Date(),
        },
      });

      throw queueError;
    }

    return res.status(202).json({
      success: true,
      message: "Agent job added to queue",
      jobId: queueJobId,
      databaseJobId: agentJob.id,
      status: "PENDING",
    });
  } catch (error) {
    console.error("Queue error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create agent job",
    });
  }
});

// Retrieve job status
router.get("/jobs/:jobId", authMiddleware, async (req, res) => {
  try {
    const job = await prisma.agentJob.findFirst({
      where: {
        queueJobId: req.params.jobId,
        userId: req.user.id,
      },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      jobId: job.queueJobId,
      status: job.status.toLowerCase(),
      prompt: job.prompt,
      result: job.result,
      error: job.error,
      duration: job.duration,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    });
  } catch (error) {
    console.error("Job status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch job status",
    });
  }
});


// Get all agent execution history for the logged-in user
router.get("/jobs", authMiddleware, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const [jobs, totalJobs] = await Promise.all([
      prisma.agentJob.findMany({
        where: {
          userId: req.user.id,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
        select: {
          id: true,
          queueJobId: true,
          prompt: true,
          status: true,
          duration: true,
          error: true,
          createdAt: true,
          completedAt: true,
        },
      }),

      prisma.agentJob.count({
        where: {
          userId: req.user.id,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        page,
        limit,
        totalJobs,
        totalPages: Math.ceil(totalJobs / limit),
      },
      jobs,
    });
  } catch (error) {
    console.error("Execution history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch execution history",
    });
  }
});


// Get AgentOps monitoring metrics
router.get("/metrics", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get job statistics from PostgreSQL
    const [
      totalJobs,
      completedJobs,
      failedJobs,
      pendingJobs,
      activeJobs,
      averageDuration,
    ] = await Promise.all([
      prisma.agentJob.count({ where: { userId } }),

      prisma.agentJob.count({
        where: { userId, status: "COMPLETED" },
      }),

      prisma.agentJob.count({
        where: { userId, status: "FAILED" },
      }),

      prisma.agentJob.count({
        where: { userId, status: "PENDING" },
      }),

      prisma.agentJob.count({
        where: { userId, status: "ACTIVE" },
      }),

      prisma.agentJob.aggregate({
        where: {
          userId,
          status: "COMPLETED",
          duration: { not: null },
        },
        _avg: { duration: true },
      }),
    ]);

    // Get live queue statistics from Redis through BullMQ
    const queueCounts = await agentQueue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed",
      "delayed"
    );

    return res.status(200).json({
      success: true,

      databaseMetrics: {
        totalJobs,
        completedJobs,
        failedJobs,
        pendingJobs,
        activeJobs,
        averageDuration:
          Math.round(averageDuration._avg.duration || 0),
      },

      queueMetrics: {
        waiting: queueCounts.waiting,
        active: queueCounts.active,
        completed: queueCounts.completed,
        failed: queueCounts.failed,
        delayed: queueCounts.delayed,
      },
    });
  } catch (error) {
    console.error("Agent metrics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch agent metrics",
    });
  }
});

export default router;
