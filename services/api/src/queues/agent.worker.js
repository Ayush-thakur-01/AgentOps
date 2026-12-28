
import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const agentWorker = new Worker(
  "agent-jobs",
  async (job) => {
    console.log(`Processing job: ${job.id}`);

    const { prompt } = job.data;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return {
      success: true,
      prompt,
      result: response.text,
    };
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
  console.error(`Job ${job?.id} failed:`, error);
});

export default agentWorker;
