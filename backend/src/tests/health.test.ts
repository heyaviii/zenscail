import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../server.js";

describe("ZenScail API", () => {
  it("returns a healthy status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("healthy");
  });

  it("requires authentication for productivity APIs", async () => {
    const response = await request(app).get("/api/v1/productivity/tasks");
    expect(response.status).toBe(401);
  });

  it("requires authentication for AI APIs", async () => {
    const response = await request(app).post("/api/v1/ai/chat").send({ message: "Plan my day" });
    expect(response.status).toBe(401);
  });
});
