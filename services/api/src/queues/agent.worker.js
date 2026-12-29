
import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";
import { GoogleGenAI } from "@google/genai";
import prisma from "../config/database.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const agentWorker = new Worker(
  "agent-jobs",
  async (job) => {
    const startTime = Date.now();

    console.log(`Processing job: ${job.id}`);

    try {
      const { prompt } = job.data;

      // Update job status to ACTIVE
      await prisma.agentJob.update({
        where: { queueJobId: String(job.id) },
        data: {
          status: "ACTIVE",
          startedAt: new Date(),
        },
      });

      // Generate response using Gemini
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
      });

      const duration = Date.now() - startTime;

      // Save successful execution in PostgreSQL
      await prisma.agentJob.update({
        where: { queueJobId: String(job.id) },
        data: {
          status: "COMPLETED",
          result: response.text,
          duration,
          completedAt: new Date(),
        },
      });

      console.log(`Job ${job.id} completed in ${duration}ms`);

      return {
        success: true,
        prompt,
        result: response.text,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      console.error(`Job ${job.id} failed:`, error);

      // Save failure details in PostgreSQL
      try {
        await prisma.agentJob.update({
          where: { queueJobId: String(job.id) },
          data: {
            status: "FAILED",
            error: error.message,
            duration,
            completedAt: new Date(),
          },
        });
      } catch (dbError) {
        console.error("Failed to update job in PostgreSQL:", dbError);
      }

      throw error;
    }
  },
  {
    connection: redisConnection,
  }
);

// Worker connection events
agentWorker.on("ready", () => {
  console.log("Agent worker is ready and waiting for jobs");
});

agentWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

// Job events
agentWorker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
  console.log("Gemini response:", result.result);
});

agentWorker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

export default agentWorker;
