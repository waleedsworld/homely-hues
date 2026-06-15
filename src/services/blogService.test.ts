import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchBlogPostBySlug } from "./blogService";

const fetchMock = vi.fn();

const okResponse = (body: unknown) =>
  ({
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  }) as Response;

describe("fetchBlogPostBySlug", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests the search_by_slug endpoint with the given slug", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ slug: "my-post", content: "hello", meta_tags: {}, url: "" })
    );

    await fetchBlogPostBySlug("my-post");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("search_by_slug");
    expect(calledUrl).toContain("slug=my-post");
  });

  it("cleans escaped newlines and collapses excessive blank lines", async () => {
    fetchMock.mockResolvedValue(
      okResponse({
        slug: "s",
        content: "line1\\nline2\n\n\n\nline3   ",
        meta_tags: {},
        url: "",
      })
    );

    const post = await fetchBlogPostBySlug("s");

    expect(post).not.toBeNull();
    // \\n becomes a real newline; runs of 3+ newlines collapse to 2; trimmed.
    expect(post!.content).toBe("line1\nline2\n\nline3");
  });

  it("returns null on a 404 response", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
    } as Response);

    expect(await fetchBlogPostBySlug("missing")).toBeNull();
  });

  it("returns null when fetch rejects", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));

    expect(await fetchBlogPostBySlug("boom")).toBeNull();
  });

  it("returns null on a non-404 error status", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Server Error",
    } as Response);

    expect(await fetchBlogPostBySlug("oops")).toBeNull();
  });
});
