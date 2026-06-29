import type {
  CandidateInput,
  ProgramAdmission,
  ProgramPlan,
} from "../types/admission";

export interface ConstraintCheckResult {
  hardFailures: string[];
  warnings: string[];
}

export function checkProgramConstraints(
  candidate: CandidateInput,
  plan?: ProgramPlan,
): ConstraintCheckResult {
  const hardFailures: string[] = [];
  const warnings: string[] = [];

  for (const constraint of plan?.constraints ?? []) {
    if (
      constraint.type === "foreignLanguage" &&
      candidate.foreignLanguage !== constraint.required
    ) {
      hardFailures.push(constraint.message);
    }

    if (
      constraint.type === "artFoundation" &&
      constraint.required &&
      !candidate.hasArtFoundation
    ) {
      if (constraint.severity === "hard") {
        hardFailures.push(constraint.message);
      } else {
        warnings.push(constraint.message);
      }
    }

    if (
      constraint.type === "subjectRequirement" &&
      constraint.requiredSubjects.length > 0
    ) {
      hardFailures.push(constraint.message);
    }
  }

  if (!candidate.obeyAdjustment) {
    warnings.push("你选择不服从专业调剂，若所填专业无法满足，退档风险会更高。");
  }

  return { hardFailures, warnings };
}

export function validateCandidateInput(candidate: CandidateInput): string[] {
  const errors: string[] = [];

  if (!Number.isInteger(candidate.rank) || candidate.rank <= 0) {
    errors.push("位次必须为正整数。");
  }

  if (
    candidate.score !== undefined &&
    (!Number.isInteger(candidate.score) || candidate.score <= 0)
  ) {
    errors.push("分数必须为正整数。");
  }

  if (!candidate.track) {
    errors.push("请选择科类或选科类别。");
  }

  return errors;
}

export function validateAdmissionsData(
  admissions: ProgramAdmission[],
  plans: ProgramPlan[],
): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const planKeys = new Set(
    plans.map((plan) => `${plan.track}:${plan.programName.trim()}`),
  );

  for (const admission of admissions) {
    const key = `${admission.track}:${admission.programName.trim()}`;

    if (!admission.programName.trim()) {
      errors.push("存在专业名称为空的录取数据。");
    }

    if (!Number.isFinite(admission.minScore) || admission.minScore <= 0) {
      errors.push(`${admission.programName} 的最低分必须为正数。`);
    }

    if (!Number.isFinite(admission.minRank) || admission.minRank <= 0) {
      errors.push(`${admission.programName} 的最低位次必须为正数。`);
    }

    if (!admission.sourceName || !admission.sourceUrl) {
      errors.push(`${admission.programName} 缺少数据来源名称或链接。`);
    }

    if (seen.has(key)) {
      errors.push(`同一科类下存在重复专业：${admission.programName}。`);
    }
    seen.add(key);

    if (!planKeys.has(key)) {
      errors.push(`${admission.programName} 未匹配到当年招生计划。`);
    }
  }

  return errors;
}
