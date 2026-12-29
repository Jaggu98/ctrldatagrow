// Choices shared by the planning card, the "Twelve ways" cards and the booking
// form, so a value picked in one place always exists in the others.

export const ENGAGEMENT_FORMATS = [
  'Guest Lectures',
  'Technical Workshops',
  'Corporate Masterclasses',
  'Business Analytics Workshops',
  'Data Science & BI Sessions',
  'Industry Case Studies',
  'Career Guidance Sessions',
  'Resume & Interview Workshops',
  'Industry Mentorship',
  'Leadership Talks',
  'Panel Discussions',
  'Hackathons & Innovation Events',
];

export const SUBJECT_PROGRAMS = [
  'Azure Databricks & Cloud Analytics',
  'Business Analytics & Decision Making',
  'Career Readiness & Placement Acceleration',
  'Hackathon Mentorship & Project Evaluation',
  'Hands-on Technical Bootcamp',
  'Keynote Address & Tech Symposium',
  'Microsoft Excel & Analytics Mastery',
  'Power BI & Tableau Dashboard Sprint',
  'Python for Modern Data Analytics',
  'SQL & MySQL Optimization Workshop',
];

export const SESSION_TOPICS = [
  'Business Analytics & Data-driven Decision Making',
  'Microsoft Excel & Career Growth in Data',
  'Power BI & Tableau (Business Intelligence)',
  'Python & Azure Databricks',
  'SQL & MySQL Database Systems',
];

export const DEPARTMENTS = [
  'Aerospace & Aeronautical Engineering',
  'All Engineering Departments (College-wide)',
  'Artificial Intelligence & Data Science (AI & DS)',
  'Artificial Intelligence & Machine Learning (AI & ML)',
  'Automobile Engineering',
  'Biomedical & Biotechnology Engineering',
  'Chemical Engineering',
  'Civil & Structural Engineering',
  'Computer Science & Engineering (CSE)',
  'Cyber Security & Forensics',
  'Data Science & Engineering',
  'Electrical & Electronics Engineering (EEE)',
  'Electronics & Communication Engineering (ECE)',
  'Industrial & Production Engineering',
  'Information Technology (IT)',
  'Management & Business Studies (MBA/BBA)',
  'Mechanical Engineering',
  'Mechatronics, Robotics & Automation',
  'Metallurgical & Materials Engineering',
  'Other Engineering / Specialization',
];

export interface BookingPrefill {
  programType?: string;
  preferredTopic?: string;
  preferredDate?: string;
  department?: string;
}

/** Today as YYYY-MM-DD in the visitor's own time zone, for date inputs. */
export const todayIso = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
