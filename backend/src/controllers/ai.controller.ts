import type { Request, Response } from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import Note from "../models/Note.js";
import { generateAIResponse } from "../services/ai/ai-provider.service.js";
import {
  executeAgentActions,
  parseActionPlan,
  parseLocalTaskAction
} from "../services/ai/agent-execution.service.js";
import type { AgentExecutionResult } from "../services/ai/agent-execution.service.js";

export const listConversations = async (req: Request, res: Response) => {
  const items = await Conversation.find({ userId: req.userId, status: "active" }).sort({ updatedAt: -1 }).limit(50);
  res.json({ success: true, data: { items } });
};

export const getConversation = async (req: Request, res: Response) => {
  const conversation = await Conversation.findOne({ _id: req.params.id, userId: req.userId });
  if (!conversation) return res.status(404).json({ success: false, message: "Conversation not found" });
  const messages = await Message.find({ conversationId: conversation._id, userId: req.userId }).sort({ createdAt: 1 }).limit(200);
  res.json({ success: true, data: { conversation, messages } });
};

export const chat = async (req: Request, res: Response) => {
  const content = typeof req.body.message === "string" ? req.body.message.trim() : "";
  if (!content) return res.status(400).json({ success: false, message: "Message is required" });
  if (content.length > 8000) return res.status(400).json({ success: false, message: "Message is too long" });
  if (!req.userId) return res.status(401).json({ success: false, message: "Authentication required" });

  let localResults: AgentExecutionResult[] = [];
  let conversation: Awaited<ReturnType<typeof Conversation.findOne>> = null;

  try {
    conversation = typeof req.body.conversationId === "string"
      ? await Conversation.findOne({ _id: req.body.conversationId, userId: req.userId })
      : null;

    if (!conversation) conversation = await Conversation.create({ userId: req.userId, title: content.slice(0, 60) });

    await Message.create({ userId: req.userId, conversationId: conversation._id, role: "user", content });

    const localActions = parseLocalTaskAction(content);
    localResults = localActions.length
      ? await executeAgentActions(req.userId, localActions)
      : [];

    const [tasks, goals, notes, history] = await Promise.all([
      Task.find({ userId: req.userId }).sort({ status: 1, priority: -1, dueAt: 1 }).limit(100),
      Goal.find({ userId: req.userId }).sort({ status: 1, deadlineAt: 1 }).limit(50),
      Note.find({ userId: req.userId, archived: false }).sort({ updatedAt: -1 }).limit(50),
      Message.find({ conversationId: conversation._id, userId: req.userId }).sort({ createdAt: -1 }).limit(20)
    ]);

    const productivityContext = JSON.stringify({
      tasks: tasks.map(({ title, status, priority, dueAt, category, description }) => ({ title, status, priority, dueAt, category, description })),
      goals: goals.map(({ title, status, currentValue, targetValue, unit, deadlineAt }) => ({ title, status, currentValue, targetValue, unit, deadlineAt })),
      notes: notes.map(({ title, content, tags }) => ({ title, content: content.slice(0, 1500), tags }))
    });

    const result = await generateAIResponse({
      systemInstruction: `You are ZenScail, an action-oriented productivity agent. Use only the authenticated user's supplied context.
You may execute workspace actions. Respond ONLY with valid JSON in this exact shape:
{"reply":"concise user-facing response","actions":[{"type":"create_task","title":"task title","description":"optional","priority":"low|medium|high|urgent","category":"optional","dueAt":"optional ISO 8601"}]}
Supported actions: create_task, complete_task, update_task. Use complete_task with {title} or {taskId}. Use update_task with {title} or {taskId} and optional status/priority/dueAt.
Never claim an action succeeded unless it is included in the execution result. Never expose internal JSON in the reply. Current user context: ${productivityContext}`,
      messages: history.reverse().map((message) => ({ role: message.role === "assistant" ? "assistant" as const : "user" as const, content: message.content }))
    });

    const plan = parseActionPlan(result.content);
    const mergedActions = localActions.length === 0 ? plan.actions : [];
    const aiResults = mergedActions.length
      ? await executeAgentActions(req.userId, mergedActions)
      : [];
    const executionResults = [...localResults, ...aiResults];
    const executionSummary = executionResults.length
      ? `\n\n**Actions:**\n${executionResults.map((item) => `- ${item.success ? "✓" : "✗"} ${item.message}`).join("\n")}`
      : "";
    const assistantContent = `${plan.reply}${executionSummary}`;

    await Message.create({
      userId: req.userId,
      conversationId: conversation._id,
      role: "assistant",
      content: assistantContent,
      metadata: {
        provider: process.env.AI_PROVIDER || "gemini",
        model: result.model,
        usage: result.usage,
        actions: executionResults
      }
    });

    await Conversation.updateOne({ _id: conversation._id }, { $set: { messageCount: await Message.countDocuments({ conversationId: conversation._id }) } });

    res.json({
      success: true,
      data: {
        conversationId: conversation._id,
        message: assistantContent,
        model: result.model,
        actions: executionResults
      }
    });
  } catch (error) {
    console.error("AI chat error:", error);
    const message = error instanceof Error ? error.message : "AI provider request failed";
    if (localResults.length && conversation) {
      const summary = localResults.map((item) => `- ${item.success ? "✓" : "✗"} ${item.message}`).join("\n");
      await Message.create({
        userId: req.userId,
        conversationId: conversation._id,
        role: "assistant",
        content: `I executed your task request.\n\n**Actions:**\n${summary}`,
        metadata: { provider: "local-agent", actions: localResults }
      });
      await Conversation.updateOne({ _id: conversation._id }, { $set: { messageCount: await Message.countDocuments({ conversationId: conversation._id }) } });
      return res.json({
        success: true,
        data: {
          conversationId: conversation._id,
          message: `I executed your task request.\n\n**Actions:**\n${summary}`,
          model: "local-agent",
          actions: localResults
        }
      });
    }
    res.status(502).json({ success: false, message: `AI provider unavailable: ${message}` });
  }
};
