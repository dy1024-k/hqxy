import { describe, expect, it } from "vitest";
import { classifyBand, generateRecommendations } from "./recommendation";
import type {
  CandidateInput,
  ProgramAdmission,
  ProgramPlan,
  ScoreSegment,
} from "../types/admission";

describe("classifyBand", () => {
  it("考生位次明显优于最低录取位次时应为保", () => {
    expect(
      classifyBand({
        equivalentPreviousRank: 80000,
        previousMinRank: 100000,
      }),
    ).toBe("保");
  });

  it("考生位次略优于最低录取位次时应为稳", () => {
    expect(
      classifyBand({
        equivalentPreviousRank: 96000,
        previousMinRank: 100000,
      }),
    ).toBe("稳");
  });

  it("考生位次略低于最低录取位次时应为冲", () => {
    expect(
      classifyBand({
        equivalentPreviousRank: 108000,
        previousMinRank: 100000,
      }),
    ).toBe("冲");
  });

  it("考生位次远低于最低录取位次时应为不推荐", () => {
    expect(
      classifyBand({
        equivalentPreviousRank: 130000,
        previousMinRank: 100000,
      }),
    ).toBe("不推荐");
  });

  it("硬性条件不满足时不应进入冲稳保", () => {
    expect(
      classifyBand({
        equivalentPreviousRank: 90000,
        previousMinRank: 100000,
        hasHardFailure: true,
      }),
    ).toBe("不推荐");
  });
});

describe("generateRecommendations", () => {
  const candidate: CandidateInput = {
    province: "陕西",
    track: "arts",
    score: 456,
    rank: 24000,
    foreignLanguage: "其他",
    hasArtFoundation: false,
    obeyAdjustment: true,
    preferredPrograms: [],
    excludedPrograms: [],
  };

  const admissions: ProgramAdmission[] = [
    {
      yearTag: "previous",
      schoolName: "西安建筑科技大学华清学院",
      province: "陕西",
      track: "arts",
      batch: "本科批",
      programName: "英语",
      minScore: 456,
      minRank: 25000,
      sourceName: "测试数据",
      sourceUrl: "https://example.com",
    },
  ];

  const plans: ProgramPlan[] = [
    {
      yearTag: "current",
      province: "陕西",
      track: "arts",
      programName: "英语",
      constraints: [
        {
          type: "foreignLanguage",
          required: "英语",
          severity: "hard",
          message: "英语专业要求高考外语语种为英语。",
        },
      ],
    },
  ];

  const segments: ScoreSegment[] = [
    {
      yearTag: "previous",
      province: "陕西",
      track: "arts",
      score: 456,
      sameScoreCount: 100,
      cumulativeRank: 25000,
    },
  ];

  it("不满足英语语种要求时应给出不推荐和风险提示", () => {
    const [result] = generateRecommendations({
      candidate,
      admissions,
      plans,
      previousSegments: segments,
    });

    expect(result.band).toBe("不推荐");
    expect(result.warnings).toContain("英语专业要求高考外语语种为英语。");
  });
});
