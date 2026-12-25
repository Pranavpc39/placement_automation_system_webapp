// Salaries are saved in LPA. A job paying at least this much is a dream job:
// placed students may still apply to one, and once placed in one they are done
export const DREAM_SALARY = 20;

export const isDreamJob = (job) => Number(job.compensation) >= DREAM_SALARY;
