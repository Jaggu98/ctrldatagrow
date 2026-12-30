export interface CollegeTestimonial {
  /** Their own words, best under 220 characters so it fits the card. */
  quote: string;
  name: string;
  role: string;
  /** `tag` of the college in INSTITUTIONS (mockData.ts), which supplies its name and logo. */
  college: string;
}

/**
 * Real quotes only, each one approved by the person named.
 * While this list is empty the section stays off the live site.
 */
export const TESTIMONIALS: CollegeTestimonial[] = [];

/** Stand-ins that show the layout on a developer's computer. They are never part of a build. */
export const SAMPLE_TESTIMONIALS: CollegeTestimonial[] = [
  { quote: 'Sample. A principal’s words go here: what the students took away from the session.', name: 'Name', role: 'Principal', college: 'VIIT' },
  { quote: 'Sample. A head of department’s words go here: how the workshop fitted the syllabus, and what the class could do afterwards that it could not do before.', name: 'Name', role: 'Head of Department', college: 'ANITS' },
  { quote: 'Sample. A student’s words go here.', name: 'Name', role: 'Student, third year', college: 'NSRIT' },
  { quote: 'Sample. A placement officer’s words go here: why they invited us, and whether they would again.', name: 'Name', role: 'Placement Officer', college: 'NHCE' },
  { quote: 'Sample. A faculty coordinator’s words go here: how the planning and the day itself went.', name: 'Name', role: 'Faculty Coordinator', college: 'MGR' },
];
