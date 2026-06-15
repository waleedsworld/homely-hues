import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { analyzeRoomImage } from "./interiorDesignApi";

const fetchMock = vi.fn();

const makeImage = () =>
  new File(["fake-bytes"], "room.jpg", { type: "image/jpeg" });

describe("analyzeRoomImage", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the image as multipart form data to the interior-design endpoint", async () => {
    const payload = {
      room_details: {
        room_type: "Bedroom",
        current_style: "Scandinavian",
        furniture: ["Bed"],
        color_scheme: ["White"],
        lighting: "Natural",
      },
      flashcards: [],
    };
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => payload,
    } as Response);

    const result = await analyzeRoomImage(makeImage());

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/interior-design");
    expect(init.method).toBe("POST");
    expect(init.body).toBeInstanceOf(FormData);
    expect(result).toEqual(payload);
  });

  it("falls back to mock analysis data when the server errors with 500", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => "boom",
    } as Response);

    const result = await analyzeRoomImage(makeImage());

    // Primary + fallback attempts, both 500 -> mock data returned.
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.room_details.room_type).toBe("Living Room");
    expect(result.flashcards.length).toBeGreaterThan(0);
  });

  it("returns mock analysis data when fetch throws", async () => {
    fetchMock.mockRejectedValue(new Error("network error"));

    const result = await analyzeRoomImage(makeImage());

    expect(result.room_details).toBeDefined();
    expect(result.flashcards[0].title).toBe("Current Room Analysis");
  });
});
