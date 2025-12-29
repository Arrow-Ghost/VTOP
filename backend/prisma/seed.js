import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed script to populate database with sample data
 * This creates initial users, subjects, and relationships
 */
async function main() {
  console.log('🌱 Starting seed...');

  // Hash password for all users
  const passwordHash = await bcrypt.hash('password123', 10);

  // Create Admin User
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash,
      email: 'admin@university.edu',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Created admin user');

  // Create Students
  const students = [];
  const studentUsernames = ['student1', 'student2', 'student3'];
  
  for (let i = 0; i < studentUsernames.length; i++) {
    const username = studentUsernames[i];
    const user = await prisma.user.upsert({
      where: { username },
      update: {},
      create: {
        username,
        passwordHash,
        email: `${username}@university.edu`,
        role: 'STUDENT',
        status: 'ACTIVE',
      },
    });

    const student = await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        registrationNumber: `REG${String(i + 1).padStart(6, '0')}`,
        program: 'Computer Science',
        semester: 3 + i,
        creditsTaken: 0,
      },
    });

    students.push({ user, student });
    console.log(`✅ Created student: ${username}`);
  }

  // Create Faculty
  const faculties = [];
  const facultyData = [
    { username: 'faculty1', facultyId: 'FAC001', department: 'Computer Science' },
    { username: 'faculty2', facultyId: 'FAC002', department: 'Mathematics' },
    { username: 'faculty3', facultyId: 'FAC003', department: 'Computer Science' },
  ];

  for (const facData of facultyData) {
    const user = await prisma.user.upsert({
      where: { username: facData.username },
      update: {},
      create: {
        username: facData.username,
        passwordHash,
        email: `${facData.username}@university.edu`,
        role: 'FACULTY',
        status: 'ACTIVE',
      },
    });

    const faculty = await prisma.faculty.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        facultyId: facData.facultyId,
        department: facData.department,
      },
    });

    faculties.push({ user, faculty });
    console.log(`✅ Created faculty: ${facData.username}`);
  }

  // Create Parent for first student
  const parentUser = await prisma.user.upsert({
    where: { username: 'parent1' },
    update: {},
    create: {
      username: 'parent1',
      passwordHash,
      email: 'parent1@university.edu',
      role: 'PARENT',
      status: 'ACTIVE',
    },
  });

  await prisma.parent.upsert({
    where: { userId: parentUser.id },
    update: {},
    create: {
      userId: parentUser.id,
      studentId: students[0].student.id,
    },
  });

  console.log('✅ Created parent user');

  // Create Subjects
  const subjects = [
    { code: 'CS301', name: 'Data Structures', credits: 4, slot: 'A1' },
    { code: 'CS302', name: 'Database Systems', credits: 4, slot: 'B1' },
    { code: 'CS303', name: 'Operating Systems', credits: 4, slot: 'C1' },
    { code: 'CS304', name: 'Computer Networks', credits: 4, slot: 'D1' },
    { code: 'MA301', name: 'Linear Algebra', credits: 3, slot: 'E1' },
    { code: 'CS305', name: 'Software Engineering', credits: 3, slot: 'A2' },
    { code: 'CS306', name: 'Web Development', credits: 3, slot: 'B2' },
  ];

  for (const subjectData of subjects) {
    await prisma.subject.upsert({
      where: { code: subjectData.code },
      update: {},
      create: subjectData,
    });
  }

  console.log('✅ Created subjects');

  // Assign Faculty to Subjects
  await prisma.facultySubject.createMany({
    data: [
      { facultyId: faculties[0].faculty.id, subjectCode: 'CS301' },
      { facultyId: faculties[0].faculty.id, subjectCode: 'CS302' },
      { facultyId: faculties[1].faculty.id, subjectCode: 'MA301' },
      { facultyId: faculties[2].faculty.id, subjectCode: 'CS303' },
      { facultyId: faculties[2].faculty.id, subjectCode: 'CS304' },
      { facultyId: faculties[0].faculty.id, subjectCode: 'CS305' },
      { facultyId: faculties[0].faculty.id, subjectCode: 'CS306' },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Assigned faculty to subjects');

  // Create some registrations
  await prisma.registration.createMany({
    data: [
      {
        studentId: students[0].student.id,
        subjectCode: 'CS301',
        facultyId: faculties[0].faculty.id,
        slot: 'A1',
      },
      {
        studentId: students[0].student.id,
        subjectCode: 'CS302',
        facultyId: faculties[0].faculty.id,
        slot: 'B1',
      },
      {
        studentId: students[0].student.id,
        subjectCode: 'MA301',
        facultyId: faculties[1].faculty.id,
        slot: 'E1',
      },
      {
        studentId: students[1].student.id,
        subjectCode: 'CS303',
        facultyId: faculties[2].faculty.id,
        slot: 'C1',
      },
    ],
    skipDuplicates: true,
  });

  // Update credits taken
  await prisma.student.update({
    where: { id: students[0].student.id },
    data: { creditsTaken: 11 },
  });

  await prisma.student.update({
    where: { id: students[1].student.id },
    data: { creditsTaken: 4 },
  });

  console.log('✅ Created registrations');

  // Create sample attendance
  await prisma.attendance.createMany({
    data: [
      { studentId: students[0].student.id, subjectCode: 'CS301', percentage: 85.5 },
      { studentId: students[0].student.id, subjectCode: 'CS302', percentage: 92.0 },
      { studentId: students[0].student.id, subjectCode: 'MA301', percentage: 78.5 },
      { studentId: students[1].student.id, subjectCode: 'CS303', percentage: 88.0 },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Created attendance records');

  // Create sample marks
  await prisma.mark.createMany({
    data: [
      { studentId: students[0].student.id, subjectCode: 'CS301', marks: 85, grade: 'A', facultyId: faculties[0].faculty.id },
      { studentId: students[0].student.id, subjectCode: 'CS302', marks: 92, grade: 'A+', facultyId: faculties[0].faculty.id },
      { studentId: students[0].student.id, subjectCode: 'MA301', marks: 78, grade: 'B+', facultyId: faculties[1].faculty.id },
      { studentId: students[1].student.id, subjectCode: 'CS303', marks: 88, grade: 'A', facultyId: faculties[2].faculty.id },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Created marks records');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

