'use strict';

// Replace the TODO strings with your own data.
const firstName = 'Vitalii';
const lastName = 'Yarish';
const group = '1P-24';
const specialty = 'Software Engineering';

// Choose a realistic number from 1 through 40.
const weeklyHours = 3;
const semesterWeeks = 15;

// Complete these expressions. Do not copy the final text as one hardcoded value.
const fullName = `${firstName} ${lastName}`;
const semesterHours = weeklyHours * semesterWeeks;
const intro = `${fullName}, ${group}, ${specialty}`;

const profile = {
    firstName,
    lastName,
    fullName,
    group,
    specialty,
    weeklyHours,
    semesterWeeks,
    semesterHours,
    intro
};

renderProfile(profile);
