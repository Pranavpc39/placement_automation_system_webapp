// The same rules the server checks when a student applies, see
// createJobApplication in jobApplicationController.js

// `student` is the answer of GET /api/students/:id
export function eligibilityRules(job, student) {
  const rules = job.eligibility || {};
  const marks = student.academicDetails?.[0];
  if (!marks) return [];
  const branches = rules.branchesAllowed || [];
  const minimum = (label, limit, value, unit = "") => ({
    label,
    need: limit > 0 ? `${limit}${unit} or above` : "No cutoff",
    have: value >= 0 ? `${value}${unit}` : "Not filled",
    ok: value >= (limit || 0),
  });
  const maximum = (label, limit, value) => ({
    label,
    need: limit > 0 ? `Up to ${limit}` : "None allowed",
    have: value,
    ok: value <= limit,
  });

  return [
    {
      label: "Branch",
      need: branches.join(", ") || "All branches",
      have: marks.branch,
      ok: branches.length === 0 || branches.includes(marks.branch),
    },
    minimum("CGPA", rules.cgpa, marks.cgpa),
    minimum("10th", rules.tenth, marks.tenthPercentage, "%"),
    minimum("12th or diploma", rules.twelth, marks.twelthPercentage, "%"),
    maximum("Active backlogs", rules.activeBacklogsAllowed, marks.activeBacklogs),
    maximum("Passive backlogs", rules.passiveBacklogsAllowed, marks.passiveBacklogs),
    {
      label: "Year down",
      need: rules.yeardownAllowed ? "Allowed" : "Not allowed",
      have: marks.yeardown ? "Yes" : "No",
      ok: rules.yeardownAllowed || !marks.yeardown,
    },
  ];
}

// Salaries are saved in LPA. Placed students may still apply to jobs paying
// at least this much (a dream job); students placed in one may not apply again
export const DREAM_SALARY = 20;

// Applications close once the visit day is over
export function applicationsClosed(job) {
  if (!job.testDay) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(job.testDay) < today;
}

// Why the student can't apply, or "" when they can
export function blockedReason(job, student) {
  if (applicationsClosed(job)) return "Applications closed";
  if (student.isPlacedDream || (student.isPlaced && job.compensation < DREAM_SALARY)) {
    return student.isPlacedDream
      ? "You are already placed in a dream job"
      : `You are placed. Only jobs paying ${DREAM_SALARY} LPA or more are open to you`;
  }
  const rules = eligibilityRules(job, student);
  if (rules.length === 0) return "Your academic details are missing";
  const failed = rules.filter(({ ok }) => !ok).map(({ label }) => label);
  return failed.length > 0 ? `Does not match: ${failed.join(", ")}` : "";
}
