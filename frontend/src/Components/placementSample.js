// Sample figures. The backend has no statistics endpoint yet.
export const MONTHLY = [
  { name: "July", placed: 142 },
  { name: "August", placed: 223 },
  { name: "September", placed: 197 },
  { name: "October", placed: 175 },
  { name: "November", placed: 131 },
];

export const BRANCHES = [
  { name: "COMP", enrolled: 284, placed: 179 },
  { name: "IT", enrolled: 223, placed: 194 },
  { name: "ENTC", enrolled: 236, placed: 158 },
  { name: "MECH", enrolled: 252, placed: 119 },
  { name: "ELE", enrolled: 261, placed: 125 },
  { name: "CIVIL", enrolled: 205, placed: 93 },
];

export const SALARY = { highest: 43, average: 12.45 };

// branches: students placed, in the same order as BRANCHES
export const TOP_COMPANIES = [
  { name: "Amazon", branches: [4, 2, 1, 0, 0, 0], male: 3, female: 4, salary: 43 },
  { name: "Codenation", branches: [1, 0, 0, 0, 0, 0], male: 1, female: 0, salary: 37 },
  { name: "PhonePe", branches: [1, 3, 1, 0, 1, 0], male: 5, female: 1, salary: 33 },
  { name: "Intuit", branches: [2, 0, 1, 1, 0, 0], male: 1, female: 3, salary: 30 },
  { name: "Nvidia", branches: [0, 2, 3, 0, 1, 0], male: 3, female: 3, salary: 28 },
];
