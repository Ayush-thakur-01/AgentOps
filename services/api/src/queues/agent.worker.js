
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

    console.log(
      `Processing job: ${job.id} | Attempt: ${job.attemptsMade + 1}/${job.opts.attempts || 1}`
    );

    const { prompt } = job.data;

    try {
      await prisma.agentJob.update({
        where: { queueJobId: String(job.id) },
        data: {
          status: "ACTIVE",
          error: null,
        },
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
      });

      const duration = Date.now() - startTime;

      await prisma.agentJob.update({
        where: { queueJobId: String(job.id) },
        data: {
          status: "COMPLETED",
          result: response.text,
          error: null,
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

      const maxAttempts = job.opts.attempts || 1;
      const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;

      console.error(`Job ${job.id} attempt failed:`, error.message);

      try {
        await prisma.agentJob.update({
          where: { queueJobId: String(job.id) },
          data: {
            status: isFinalAttempt ? "FAILED" : "PENDING",
            error: error.message,
            duration,
            ...(isFinalAttempt && { completedAt: new Date() }),
          },
        });
      } catch (dbError) {
        console.error("Failed to update PostgreSQL:", dbError);
      }

      throw error;
    }
  },
  {
    connection: redisConnection,
  }
);

agentWorker.on("ready", () => {
  console.log("Agent worker is ready and waiting for jobs");
});

agentWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

agentWorker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
  console.log("Gemini response:", result.result);
});

agentWorker.on("failed", (job, error) => {
  console.error(
    `Job ${job?.id} failed. Attempts made: ${job?.attemptsMade}`,
    error.message
  );
});

export default agentWorker;

