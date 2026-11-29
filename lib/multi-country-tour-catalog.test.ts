import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetchReliable } from "@/lib/api";
import { loadMultiCountryTourCatalog } from "@/lib/multi-country-tour-catalog";

vi.mock("@/lib/api", () => ({ apiFetchReliable: vi.fn() }));

const fetchApi = vi.mocked(apiFetchReliable);

const endpoint =
  "tours?order_by=display_order%2Casc&categories.slug=egypt-and-jordan-tour-packages";

describe("multi-country tour catalog", () => {
  beforeEach(() => fetchApi.mockReset());

  it("asks for the slower catalog with a bounded per-attempt timeout", async () => {
    fetchApi.mockResolvedValueOnce({
      ok: true,
      value: { data: [{ id: 1 }, { id: 2 }], total: 2, last_page: 1 },
    });

    const result = await loadMultiCountryTourCatalog(endpoint, "fr", 12, 1);

    expect(result).toMatchObject({ status: "ok", tours: [{ id: 1 }, { id: 2 }] });
    expect(fetchApi).toHaveBeenCalledWith(
      `${endpoint}&page_limit=12&page=1`,
      { locale: "fr" },
      { timeoutMs: 26000, maxAttempts: 2 },
    );
  });

  it("accepts the paginated list shape", async () => {
    fetchApi.mockResolvedValueOnce({
      ok: true,
      value: {
        data: {
          data: [{ id: 1 }, { id: 2 }],
          from: 1,
          to: 2,
          total: 2,
          last_page: 1,
        },
      },
    });

    const result = await loadMultiCountryTourCatalog(endpoint, "de", 12, 1);

    expect(result).toMatchObject({
      status: "ok",
      tours: [{ id: 1 }, { id: 2 }],
      meta: { from: 1, to: 2, total: 2, lastPage: 1 },
    });
  });

  it("keeps a successful zero distinct from an unavailable catalog", async () => {
    fetchApi.mockResolvedValueOnce({
      ok: true,
      value: { data: { data: [], total: 0, last_page: 1 } },
    });

    const result = await loadMultiCountryTourCatalog(endpoint, "en", 12, 1);

    expect(result).toEqual({
      status: "ok",
      tours: [],
      meta: { from: 0, to: 0, total: 0, lastPage: 1 },
    });
  });

  it("reports unavailable when the request ultimately fails", async () => {
    fetchApi.mockResolvedValueOnce({ ok: false, reason: "error" });

    await expect(
      loadMultiCountryTourCatalog(endpoint, "en", 12, 1),
    ).resolves.toEqual({ status: "unavailable" });
  });

  it.each([
    ["null", null],
    ["missing data", { meta: { total: 2 } }],
    ["non-list data", { data: "unexpected" }],
  ])("reports unavailable for a malformed %s response", async (_label, value) => {
    fetchApi.mockResolvedValueOnce({ ok: true, value });

    await expect(
      loadMultiCountryTourCatalog(endpoint, "es", 12, 1),
    ).resolves.toEqual({ status: "unavailable" });
  });
});
