import { describe, expect, it } from "vitest";
import {
  findEquivalentPreviousScore,
  getEquivalentPreviousRank,
} from "./equivalentScore";
import type { ScoreSegment } from "../types/admission";

describe("getEquivalentPreviousRank", () => {
  it("有两年总人数时按比例换算等效去年位次", () => {
    expect(
      getEquivalentPreviousRank({
        candidateRank: 100000,
        currentTotalCandidates: 200000,
        previousTotalCandidates: 180000,
      }),
    ).toBe(90000);
  });

  it("缺少总人数时直接使用今年位次", () => {
    expect(getEquivalentPreviousRank({ candidateRank: 95000 })).toBe(95000);
  });

  it("位次不是正数时抛出错误", () => {
    expect(() => getEquivalentPreviousRank({ candidateRank: 0 })).toThrow(
      "考生位次必须为正整数",
    );
  });
});

describe("findEquivalentPreviousScore", () => {
  const segments: ScoreSegment[] = [
    {
      yearTag: "previous",
      province: "陕西",
      track: "science",
      score: 438,
      sameScoreCount: 100,
      cumulativeRank: 86000,
    },
    {
      yearTag: "previous",
      province: "陕西",
      track: "science",
      score: 428,
      sameScoreCount: 100,
      cumulativeRank: 95000,
    },
  ];

  it("能找到最接近等效位次的去年分数", () => {
    expect(findEquivalentPreviousScore(94000, segments)).toBe(428);
  });

  it("空一分一段表返回 undefined", () => {
    expect(findEquivalentPreviousScore(94000, [])).toBeUndefined();
  });
});
