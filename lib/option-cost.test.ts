import { describe, expect, it } from "vitest";
import { optionCost } from "@/lib/option-cost";

describe("optionCost pricing_groups lookup", () => {
  it("selects the group by adults only, not adults + children", () => {
    const option = {
      adult_price: 70,
      child_price: 20,
      pricing_groups: [
        { from: 2, to: 2, price: 55, child_price: 20 },
        { from: 3, to: 100, price: 45, child_price: 20 },
      ],
    };

    // 2 adults + 1 child: adults (2) matches the 2..2 group, so the
    // 3..100 group must not be selected even though the party size is 3.
    expect(optionCost(option, 2, 1)).toBe(55 * 2 + 20 * 1);
    expect(optionCost(option, 2, 1)).toBe(130);
  });

  it("falls back to base adult_price and child_price when adults match no group", () => {
    const option = {
      adult_price: 70,
      child_price: 30,
      pricing_groups: [
        { from: 2, to: 2, price: 55, child_price: 20 },
        { from: 3, to: 100, price: 45, child_price: 20 },
      ],
    };

    // 1 adult + 2 children: adults (1) is outside every group range.
    expect(optionCost(option, 1, 2)).toBe(70 * 1 + 30 * 2);
    expect(optionCost(option, 1, 2)).toBe(130);
  });

  it("preserves a zero child_price from the base option", () => {
    const option = {
      adult_price: 20,
      child_price: 0,
      pricing_groups: [],
    };

    expect(optionCost(option, 2, 1)).toBe(20 * 2 + 0);
    expect(optionCost(option, 2, 1)).toBe(40);
  });

  it("preserves a zero child_price from a matching group", () => {
    const option = {
      adult_price: 20,
      child_price: 0,
      pricing_groups: [{ from: 2, to: 2, price: 15, child_price: 0 }],
    };

    expect(optionCost(option, 2, 1)).toBe(15 * 2 + 0);
    expect(optionCost(option, 2, 1)).toBe(30);
  });
});
