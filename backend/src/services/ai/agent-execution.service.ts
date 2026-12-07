import Task from "../../models/Task.js";

export type AgentAction =
  | { type: "create_task"; title: string; description?: string; priority?: "low" | "medium" | "high" | "urgent"; category?: string; dueAt?: string }
  | { type: "complete_task"; taskId?: string; title?: string }
  | { type: "update_task"; taskId?: string; title?: string; status?: "todo" | "in_progress" | "completed" | "cancelled"; priority?: "low" | "medium" | "high" | "urgent"; dueAt?: string };

export interface AgentExecutionResult {
  type: AgentAction["type"];
  success: boolean;
  message: string;
  taskId?: string;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const parseActionPlan = (content: string): { reply: string; actions: AgentAction[] } => {
  let parsed: unknown = null;

  try {
    parsed = JSON.parse(content);
  } catch {
    const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) {
      try {
        parsed = JSON.parse(fenced[1]);
      } catch {
        parsed = null;
      }
    }
  }

  if (!parsed || typeof parsed !== "object") return { reply: content, actions: [] };

  const plan = parsed as { reply?: unknown; actions?: unknown };
  const actions = Array.isArray(plan.actions)
    ? plan.actions.filter((action): action is AgentAction => {
        if (!action || typeof action !== "object") return false;
        const typed = action as { type?: unknown; title?: unknown };
        return typeof typed.type === "string" && (
          (typed.type === "create_task" && typeof typed.title === "string") ||
          (typed.type === "complete_task" && (typeof typed.title === "string" || typeof (action as { taskId?: unknown }).taskId === "string")) ||
          (typed.type === "update_task" && (typeof typed.title === "string" || typeof (action as { taskId?: unknown }).taskId === "string"))
        );
    }).map((action) => action as AgentAction)
    : [];

  return {
    reply: typeof plan.reply === "string" ? plan.reply : content,
    actions
  };
};

export const parseLocalTaskAction = (content: string): AgentAction[] => {
  const text = content.trim();
  const createMatch = text.match(
    /^(?:(?:please|hey|mujhe(?:\s+ek)?)\s+)?(?:(?:add|create)\s+(?:(?:a|ek)\s+)?task|task\s+(?:add|create|bana(?:o|na)?|jod(?:o|na)?)(?:\s+kar(?:o|na|do|dena)(?:\s+hai)?)?)(?:\s*(?:to|:|-)?\s*)(.+)$/i
  );
  if (createMatch) {
    const title = createMatch[1].trim().replace(/^(?:to|:|-)\s*/i, "").replace(/[.!]$/, "").slice(0, 200);
    if (title) return [{ type: "create_task", title }];
  }

  const completeMatch = text.match(/^(?:complete|finish|mark)\s+(?:the\s+)?task\s+(.+?)(?:\s+(?:as\s+)?(?:completed?|done))?[.!]?$/i);
  if (completeMatch) {
    return [{ type: "complete_task", title: completeMatch[1].trim() }];
  }

  return [];
};

export const executeAgentActions = async (userId: string, actions: AgentAction[]): Promise<AgentExecutionResult[]> => {
  const results: AgentExecutionResult[] = [];

  for (const action of actions) {
    try {
      if (action.type === "create_task") {
        const task = await Task.create({
          userId,
          title: action.title.trim(),
          description: action.description || "",
          priority: action.priority || "medium",
          category: action.category || "General",
          dueAt: action.dueAt ? new Date(action.dueAt) : undefined,
          status: "todo"
        });
        results.push({ type: action.type, success: true, taskId: String(task._id), message: `Created task "${task.title}"` });
        continue;
      }

      if (action.type === "complete_task") {
        let task = action.taskId
          ? await Task.findOne({ _id: action.taskId, userId })
          : null;

        if (!task && action.title) {
          task = await Task.findOne({
            userId,
            status: { $ne: "completed" },
            title: { $regex: escapeRegex(action.title), $options: "i" }
          }).sort({ updatedAt: -1 });
        }

        if (!task) {
          results.push({ type: action.type, success: false, message: `Could not find task "${action.title || action.taskId || ""}"` });
          continue;
        }

        task.status = "completed";
        task.completedAt = new Date();
        await task.save();
        results.push({ type: action.type, success: true, taskId: String(task._id), message: `Completed task "${task.title}"` });
        continue;
      }

      if (action.type === "update_task") {
        const update: Record<string, unknown> = {};
        if (action.status) update.status = action.status;
        if (action.priority) update.priority = action.priority;
        if (action.dueAt) update.dueAt = new Date(action.dueAt);
        if (action.status === "completed") update.completedAt = new Date();
        if (action.status && action.status !== "completed") update.completedAt = null;

        let task = action.taskId
          ? await Task.findOne({ _id: action.taskId, userId })
          : null;
        if (!task && action.title) {
          task = await Task.findOne({
            userId,
            title: { $regex: escapeRegex(action.title), $options: "i" }
          }).sort({ updatedAt: -1 });
        }
        if (!task) {
          results.push({ type: action.type, success: false, message: `Could not find task "${action.title || action.taskId || ""}"` });
          continue;
        }

        await Task.updateOne({ _id: task._id, userId }, { $set: update });
        results.push({ type: action.type, success: true, taskId: String(task._id), message: `Updated task "${task.title}"` });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Task action failed";
      results.push({ type: action.type, success: false, message });
    }
  }

  return results;
};
