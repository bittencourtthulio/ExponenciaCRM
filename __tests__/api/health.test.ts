import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns status 200 with ok", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
  });
});
