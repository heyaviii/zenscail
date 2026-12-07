import { describe, expect, it } from "vitest";
import { parseActionPlan, parseLocalTaskAction } from "../services/ai/agent-execution.service.js";

describe("agent task action parsing", () => {
  it("parses direct English task creation commands", () => {
    expect(parseLocalTaskAction("Add task: Prepare tomorrow's presentation")).toEqual([
      { type: "create_task", title: "Prepare tomorrow's presentation" }
    ]);
  });

  it("parses Hinglish task creation commands", () => {
    expect(parseLocalTaskAction("Task add karo: Rohan ko project update bhejna")).toEqual([
      { type: "create_task", title: "Rohan ko project update bhejna" }
    ]);
    expect(parseLocalTaskAction("Mujhe ek task add karna hai: Submit the report")).toEqual([
      { type: "create_task", title: "Submit the report" }
    ]);
  });

  it("extracts valid actions from the AI's structured response", () => {
    expect(parseActionPlan('{"reply":"Done","actions":[{"type":"create_task","title":"Review proposal"}]}')).toEqual({
      reply: "Done",
      actions: [{ type: "create_task", title: "Review proposal" }]
    });
  });
});
