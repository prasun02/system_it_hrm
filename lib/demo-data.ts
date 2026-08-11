export type EmployeeStatus = "Active" | "Probation" | "On leave" | "Resigned";

export type Employee = {
  id: string;
  name: string;
  initials: string;
  email: string;
  department: string;
  designation: string;
  branch: string;
  type: "Permanent" | "Contract" | "Intern";
  status: EmployeeStatus;
  joined: string;
  profileCompletion: number;
  manager: string;
  phone: string;
};

const departments = [
  "Operations",
  "Sales & Marketing",
  "Technical Support",
  "Accounts & Finance",
  "Human Resources",
  "Information Technology",
  "Administration",
  "Procurement",
  "Customer Success",
  "Quality Assurance",
];

const designations = [
  "Operations Executive",
  "Sales Associate",
  "Support Engineer",
  "Accounts Officer",
  "HR Executive",
  "Team Lead",
  "Senior Executive",
  "Coordinator",
  "Analyst",
  "Manager",
  "System Administrator",
  "Branch Manager",
  "Software Engineer",
  "QA Engineer",
  "Network Engineer",
  "Recruitment Specialist",
  "Training Officer",
  "Procurement Officer",
  "Customer Success Executive",
  "Administrative Officer",
  "Payroll Officer",
  "General Manager",
];

const fictionalNames = [
  "Samira Noor",
  "Tahmid Reza",
  "Nabila Karim",
  "Rafi Chowdhury",
  "Maya Sultana",
  "Adnan Rahim",
  "Tania Mahmud",
  "Naveed Haque",
  "Farah Zaman",
  "Omar Hossain",
  "Lamia Ahmed",
  "Shafin Kabir",
  "Ishrat Jahan",
  "Rayhan Alam",
  "Sohana Islam",
  "Abrar Hasan",
  "Nusrat Maliha",
  "Fahim Azad",
  "Mehjabin Toma",
  "Tanvir Shah",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const employees: Employee[] = Array.from({ length: 100 }, (_, index) => {
  const sequence = index + 1;
  const baseName = fictionalNames[index % fictionalNames.length];
  const name = sequence === 1
    ? "Bandhan"
    : index < fictionalNames.length
      ? baseName
      : `${baseName} ${Math.floor(index / fictionalNames.length) + 1}`;
  const department = sequence === 1 ? "Information Technology" : departments[index % departments.length];
  const status: EmployeeStatus =
    index < 84
      ? "Active"
      : index < 92
        ? "Probation"
        : index < 97
          ? "On leave"
          : "Resigned";

  return {
    id: `SIT-${String(sequence).padStart(4, "0")}`,
    name,
    initials: initials(name),
    email: sequence === 1 ? "bandhan@systemit.demo" : `employee${String(sequence).padStart(3, "0")}@systemit.demo`,
    department,
    designation: sequence === 1 ? "System Administrator" : designations[index % designations.length],
    branch: sequence === 1 ? "Dhaka Head Office" : ["Dhaka Head Office", "Barishal Branch", "Chattogram Branch", "Khulna Branch", "Rajshahi Branch"][index % 5],
    type: sequence === 1 ? "Permanent" : index % 13 === 0 ? "Intern" : index % 5 === 0 ? "Contract" : "Permanent",
    status,
    joined: `${2020 + (index % 6)}-${String((index % 12) + 1).padStart(2, "0")}-${String((index % 26) + 1).padStart(2, "0")}`,
    profileCompletion: index % 17 === 0 ? 72 : index % 11 === 0 ? 86 : 100,
    manager: ["Maya Sultana", "Rafi Chowdhury", "Samira Noor"][index % 3],
    phone: `+880 17XX-XXX-${String(1000 + sequence).slice(-4)}`,
  };
});

export const departmentHealth = [
  { name: "Human Resources", value: 96 },
  { name: "Information Technology", value: 94 },
  { name: "Accounts & Finance", value: 93 },
  { name: "Quality Assurance", value: 91 },
  { name: "Technical Support", value: 89 },
  { name: "Customer Success", value: 88 },
  { name: "Sales & Marketing", value: 87 },
  { name: "Administration", value: 86 },
  { name: "Procurement", value: 85 },
  { name: "Operations", value: 78 },
];

export const pendingApprovals = [
  { id: 1, title: "Leave requests", meta: "Oldest pending for 3 days", count: 5, symbol: "◇", tone: "blue" },
  { id: 2, title: "Attendance corrections", meta: "2 require HR verification", count: 3, symbol: "◷", tone: "orange" },
  { id: 3, title: "New employee profiles", meta: "Ready for final review", count: 2, symbol: "◎", tone: "green" },
  { id: 4, title: "Document verification", meta: "National ID and contracts", count: 2, symbol: "□", tone: "purple" },
];

export const attendanceActivity = [
  { name: "Samira Noor", initials: "SN", department: "Human Resources", status: "Present", time: "8:48 AM" },
  { name: "Tahmid Reza", initials: "TR", department: "Operations", status: "Late", time: "9:19 AM" },
  { name: "Nabila Karim", initials: "NK", department: "Technical Support", status: "Present", time: "8:54 AM" },
  { name: "Rafi Chowdhury", initials: "RC", department: "Sales & Marketing", status: "Present", time: "8:41 AM" },
];

export const auditEvents = [
  { id: "AUD-01192", actor: "Bandhan", action: "Updated employee profile", module: "Employees", record: "SIT-0012", time: "11 Aug 2026, 11:32 AM", risk: "Standard" },
  { id: "AUD-01191", actor: "Samira Noor", action: "Verified employee document", module: "Documents", record: "DOC-0088", time: "27 Jul 2026, 3:58 PM", risk: "Sensitive" },
  { id: "AUD-01190", actor: "System", action: "Generated profile completion alerts", module: "Automation", record: "BATCH-0727", time: "27 Jul 2026, 3:30 PM", risk: "Standard" },
  { id: "AUD-01189", actor: "Bandhan", action: "Ran full demo scenario", module: "Demo Control", record: "DEMO-0018", time: "11 Aug 2026, 10:06 AM", risk: "High" },
  { id: "AUD-01188", actor: "Nabila Karim", action: "Viewed own employee profile", module: "Employees", record: "SIT-0003", time: "11 Aug 2026, 9:48 AM", risk: "Standard" },
  { id: "AUD-01187", actor: "Samira Noor", action: "Downloaded employee document", module: "Documents", record: "DOC-0051", time: "27 Jul 2026, 1:16 PM", risk: "Sensitive" },
];

export const departmentsSummary = [
  { name: "Operations", lead: "Maya Sultana", headcount: 16, openRoles: 2, attendance: 78, color: "orange" },
  { name: "Sales & Marketing", lead: "Rafi Chowdhury", headcount: 14, openRoles: 1, attendance: 87, color: "blue" },
  { name: "Technical Support", lead: "Nabila Karim", headcount: 14, openRoles: 1, attendance: 89, color: "purple" },
  { name: "Accounts & Finance", lead: "Omar Hossain", headcount: 10, openRoles: 0, attendance: 93, color: "green" },
  { name: "Human Resources", lead: "Samira Noor", headcount: 8, openRoles: 1, attendance: 96, color: "pink" },
  { name: "Information Technology", lead: "Bandhan", headcount: 12, openRoles: 1, attendance: 94, color: "blue" },
  { name: "Administration", lead: "Tania Mahmud", headcount: 8, openRoles: 0, attendance: 86, color: "green" },
  { name: "Procurement", lead: "Naveed Haque", headcount: 6, openRoles: 0, attendance: 85, color: "orange" },
  { name: "Customer Success", lead: "Farah Zaman", headcount: 7, openRoles: 1, attendance: 88, color: "purple" },
  { name: "Quality Assurance", lead: "Tahmid Reza", headcount: 5, openRoles: 0, attendance: 91, color: "pink" },
];
