import { CampusPlace, FacultyInfo } from '../types';

/**
 * Supported campus faculties shown in FEIN.
 * Set `available: true` once a faculty's rooms and directions are added below.
 */
export const CAMPUS_FACULTIES: FacultyInfo[] = [
  {
    id: 'economics-business',
    name: 'Economics and Business Administration',
    nameAr: 'كلية الاقتصاد وإدارة الأعمال',
    available: true,
  },
  {
    id: 'engineering',
    name: 'Engineering',
    nameAr: 'كلية الهندسة',
    available: false,
  },
  {
    id: 'nursing',
    name: 'Nursing',
    nameAr: 'كلية التمريض',
    available: false,
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    nameAr: 'كلية علوم الحاسب',
    available: false,
  },
  {
    id: 'physical-therapy',
    name: 'Physical Therapy',
    nameAr: 'كلية العلاج الطبيعي',
    available: false,
  },
];

/**
 * Local campus directory for FEIN (Campus Location Finder).
 * Purely text-based bilingual (English + Arabic) directions — no maps or GPS.
 */
export const CAMPUS_PLACES: CampusPlace[] = [
  // ================= First Floor | الدور الأول =================
  {
    id: 'eba-classroom-1',
    facultyId: 'economics-business',
    name: 'Classroom 1',
    nameAr: 'القاعة الدراسية 1',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Classroom 1',
    category: 'classroom',
    directionsEn:
      'From the main gate, turn left; Classroom 1 is on your left, next to Classroom 2.',
    directionsAr:
      'من البوابة الرئيسية، اتجه يسارًا، وستجد القاعة الدراسية 1 على يسارك بجوار القاعة الدراسية 2.',
    landmarks: 'Main Gate, Classroom 2',
    keywords: ['classroom 1', 'class 1', '1', 'قاعة 1', 'القاعة الدراسية 1', 'بيزنس'],
    popular: true,
  },
  {
    id: 'eba-classroom-2',
    facultyId: 'economics-business',
    name: 'Classroom 2',
    nameAr: 'القاعة الدراسية 2',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Classroom 2',
    category: 'classroom',
    directionsEn:
      'From the main gate, turn left; Classroom 2 is on your left, next to Classroom 1.',
    directionsAr:
      'من البوابة الرئيسية، اتجه يسارًا، وستجد القاعة الدراسية 2 على يسارك بجوار القاعة الدراسية 1.',
    landmarks: 'Main Gate, Classroom 1',
    keywords: ['classroom 2', 'class 2', '2', 'قاعة 2', 'القاعة الدراسية 2', 'بيزنس'],
  },
  {
    id: 'eba-staircase',
    facultyId: 'economics-business',
    name: 'Staircase',
    nameAr: 'السلم',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Main Stairs',
    category: 'service',
    directionsEn:
      "From the main gate, look to your right; the staircase is there, before the Girls' Restrooms.",
    directionsAr:
      'من البوابة الرئيسية، انظر إلى يمينك، وستجد السلم قبل دورات مياه الطالبات.',
    landmarks: "Main Gate, Girls' Restrooms",
    additionalInfo: 'Leads directly to the Second Floor and Third Floor.',
    keywords: ['staircase', 'stairs', 'سلم', 'السلم', 'درج'],
  },
  {
    id: 'eba-girls-restrooms',
    facultyId: 'economics-business',
    name: "Girls' Restrooms",
    nameAr: 'دورات مياه الطالبات',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Restrooms (Girls)',
    category: 'service',
    directionsEn:
      "From the main gate, turn right and pass the staircase; the Girls' Restrooms are right next to it.",
    directionsAr:
      'من البوابة الرئيسية، اتجه يمينًا وتجاوز السلم، وستجد دورات مياه الطالبات بجواره مباشرة.',
    landmarks: 'Staircase, Nursing Library',
    keywords: ['girls', 'restrooms', 'bathroom', 'wc', 'طالبات', 'دورات مياه', 'حمام'],
  },
  {
    id: 'eba-nursing-library',
    facultyId: 'economics-business',
    name: 'Nursing Library',
    nameAr: 'مكتبة التمريض',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Nursing Library',
    category: 'service',
    directionsEn:
      "From the main gate, turn right and pass the staircase and the Girls' Restrooms; the Nursing Library is next.",
    directionsAr:
      'من البوابة الرئيسية، اتجه يمينًا وتجاوز السلم ودورات مياه الطالبات، وستجد مكتبة التمريض بعدهما.',
    landmarks: "Girls' Restrooms, Classroom 3",
    keywords: ['nursing library', 'library', 'مكتبة التمريض', 'مكتبة'],
    popular: true,
  },
  {
    id: 'eba-classroom-3',
    facultyId: 'economics-business',
    name: 'Classroom 3',
    nameAr: 'القاعة الدراسية 3',
    building: 'Economics & Business Administration',
    floor: 'First Floor',
    room: 'Classroom 3',
    category: 'classroom',
    directionsEn:
      "From the main gate, turn right and pass the staircase, the Girls' Restrooms, and the Nursing Library; Classroom 3 is next to the library.",
    directionsAr:
      'من البوابة الرئيسية، اتجه يمينًا وتجاوز السلم ودورات مياه الطالبات ومكتبة التمريض، وستجد القاعة الدراسية 3 بجوار المكتبة.',
    landmarks: "Nursing Library, Girls' Restrooms",
    keywords: ['classroom 3', 'class 3', '3', 'قاعة 3', 'القاعة الدراسية 3'],
  },

  // ================= Second Floor | الدور الثاني =================
  {
    id: 'eba-ta-office',
    facultyId: 'economics-business',
    name: "Teaching Assistants' Office",
    nameAr: 'مكتب مساعدي التدريس',
    building: 'Economics & Business Administration',
    floor: 'Second Floor',
    room: "TA's Office",
    category: 'office',
    directionsEn:
      'Take the stairs on your right to the second floor and turn left; the office is the first on your left.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثاني ثم اتجه يسارًا، وستجد مكتب مساعدي التدريس أول مكتب على يسارك.',
    landmarks: 'Second Floor Staircase, Hall 1',
    keywords: ['teaching assistants', 'ta office', 'office', 'مساعدي التدريس', 'معيدين', 'مكتب'],
  },
  {
    id: 'eba-hall-1',
    facultyId: 'economics-business',
    name: 'Hall 1',
    nameAr: 'قاعة المحاضرات 1',
    building: 'Economics & Business Administration',
    floor: 'Second Floor',
    room: 'Hall 1',
    category: 'hall',
    directionsEn:
      "Take the stairs on your right to the second floor and turn left; Hall 1 is immediately to the left of the Teaching Assistants' Office.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثاني ثم اتجه يسارًا، وستجد قاعة المحاضرات 1 على يسار مكتب مساعدي التدريس مباشرة.',
    landmarks: "Teaching Assistants' Office, Second Floor Landing",
    keywords: ['hall 1', 'lecture hall 1', 'قاعة المحاضرات 1', 'مدرج 1', 'قاعة 1'],
    popular: true,
  },
  {
    id: 'eba-boys-restrooms',
    facultyId: 'economics-business',
    name: "Boys' Restrooms",
    nameAr: 'دورات مياه الطلاب',
    building: 'Economics & Business Administration',
    floor: 'Second Floor',
    room: 'Restrooms (Boys)',
    category: 'service',
    directionsEn:
      "Take the stairs on your right to the second floor and turn right; the Boys' Restrooms are on your right, before Classroom 4.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثاني ثم اتجه يمينًا، وستجد دورات مياه الطلاب على يمينك قبل القاعة الدراسية 4.',
    landmarks: 'Second Floor Stairs, Classroom 4',
    keywords: ['boys', 'restrooms', 'bathroom', 'wc', 'طلاب', 'دورات مياه', 'حمام'],
  },
  {
    id: 'eba-classroom-4',
    facultyId: 'economics-business',
    name: 'Classroom 4',
    nameAr: 'القاعة الدراسية 4',
    building: 'Economics & Business Administration',
    floor: 'Second Floor',
    room: 'Classroom 4',
    category: 'classroom',
    directionsEn:
      "Take the stairs on your right to the second floor, turn right, and pass the Boys' Restrooms; Classroom 4 is next.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثاني، واتجه يمينًا وتجاوز دورات مياه الطلاب، وستجد القاعة الدراسية 4 بعدها.',
    landmarks: "Boys' Restrooms, Classroom 5",
    keywords: ['classroom 4', 'class 4', '4', 'قاعة 4', 'القاعة الدراسية 4'],
  },
  {
    id: 'eba-classroom-5',
    facultyId: 'economics-business',
    name: 'Classroom 5',
    nameAr: 'القاعة الدراسية 5',
    building: 'Economics & Business Administration',
    floor: 'Second Floor',
    room: 'Classroom 5',
    category: 'classroom',
    directionsEn:
      "Take the stairs on your right to the second floor, turn right, and pass the Boys' Restrooms and Classroom 4; Classroom 5 is right after.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثاني، واتجه يمينًا وتجاوز دورات مياه الطلاب والقاعة الدراسية 4، وستجد القاعة الدراسية 5 بعدها مباشرة.',
    landmarks: "Classroom 4, Boys' Restrooms",
    keywords: ['classroom 5', 'class 5', '5', 'قاعة 5', 'القاعة الدراسية 5'],
  },

  // ================= Third Floor | الدور الثالث =================
  {
    id: 'eba-business-library',
    facultyId: 'economics-business',
    name: 'Business Library',
    nameAr: 'مكتبة الأعمال',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: 'Business Library',
    category: 'service',
    directionsEn:
      'Take the stairs on your right to the third floor and turn left; the Business Library is the first location on your left.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث ثم اتجه يسارًا، وستجد مكتبة الأعمال أول مكان على يسارك.',
    landmarks: 'Third Floor Stairs, Hall 2',
    keywords: ['business library', 'library', 'مكتبة الأعمال', 'مكتبة', 'بيزنس'],
    popular: true,
  },
  {
    id: 'eba-hall-2',
    facultyId: 'economics-business',
    name: 'Hall 2',
    nameAr: 'قاعة المحاضرات 2',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: 'Hall 2',
    category: 'hall',
    directionsEn:
      'Take the stairs on your right to the third floor, turn left, and pass the Business Library; Hall 2 is next to it.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث، واتجه يسارًا وتجاوز مكتبة الأعمال، وستجد قاعة المحاضرات 2 بجوارها.',
    landmarks: "Business Library, Faculty Members' Assistants' Office",
    keywords: ['hall 2', 'lecture hall 2', 'قاعة المحاضرات 2', 'مدرج 2', 'قاعة 2'],
    popular: true,
  },
  {
    id: 'eba-faculty-assistants-office',
    facultyId: 'economics-business',
    name: "Faculty Members' Assistants' Office",
    nameAr: 'مكتب مساعدي أعضاء هيئة التدريس',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: "Assistants' Office",
    category: 'office',
    directionsEn:
      'Take the stairs on your right to the third floor and turn left; the office is on your left, opposite Hall 2.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث ثم اتجه يسارًا، وستجد مكتب مساعدي أعضاء هيئة التدريس على يسارك قبالة قاعة المحاضرات 2.',
    landmarks: 'Hall 2, Business Library',
    keywords: ['faculty assistants', 'assistants office', 'مساعدي أعضاء هيئة التدريس', 'مكتب'],
  },
  {
    id: 'eba-faculty-restrooms',
    facultyId: 'economics-business',
    name: 'Faculty Restrooms',
    nameAr: 'دورات مياه أعضاء هيئة التدريس',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: 'Faculty Restrooms',
    category: 'service',
    directionsEn:
      'Take the stairs on your right to the third floor and turn right; the Faculty Restrooms are the first location on your right.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث ثم اتجه يمينًا، وستجد دورات مياه أعضاء هيئة التدريس أول مكان على يمينك.',
    landmarks: 'Third Floor Stairs, Office of the Dean',
    keywords: ['faculty restrooms', 'restrooms', 'دورات مياه أعضاء هيئة التدريس', 'حمام'],
  },
  {
    id: 'eba-deans-office',
    facultyId: 'economics-business',
    name: 'Office of the Dean',
    nameAr: 'مكتب عميدة الكلية - نفين محمد',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: "Dean's Office",
    category: 'office',
    directionsEn:
      'Take the stairs on your right to the third floor, turn right, and pass the Faculty Restrooms; the Office of the Dean, Nevin Mohamed, is next.',
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث، واتجه يمينًا وتجاوز دورات مياه أعضاء هيئة التدريس، وستجد مكتب عميدة الكلية نفين محمد بعدها.',
    landmarks: 'Faculty Restrooms, Office of the Vice Dean',
    additionalInfo: 'Dean: Prof. Nevin Mohamed.',
    keywords: ['dean', 'nevin mohamed', 'office of the dean', 'عميدة', 'نفين محمد', 'العميد'],
    popular: true,
  },
  {
    id: 'eba-vice-deans-office',
    facultyId: 'economics-business',
    name: 'Office of the Vice Dean',
    nameAr: 'مكتب وكيلة الكلية - د. ريهام محمود',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: "Vice Dean's Office",
    category: 'office',
    directionsEn:
      "Take the stairs on your right to the third floor, turn right, and pass the Faculty Restrooms and the Dean's Office; the Office of the Vice Dean, Dr. Reham Mahmoud, is next.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث، واتجه يمينًا وتجاوز دورات المياه ومكتب العميدة، وستجد مكتب وكيلة الكلية الدكتورة ريهام محمود بعدها.',
    landmarks: 'Office of the Dean, Office of the College Secretary',
    additionalInfo: 'Vice Dean: Dr. Reham Mahmoud.',
    keywords: ['vice dean', 'reham mahmoud', 'وكيلة', 'ريهام محمود', 'الوكيل'],
  },
  {
    id: 'eba-college-secretary-office',
    facultyId: 'economics-business',
    name: 'Office of the College Secretary',
    nameAr: 'مكتب أمين الكلية - د. ميار السيد',
    building: 'Economics & Business Administration',
    floor: 'Third Floor',
    room: 'College Secretary Office',
    category: 'office',
    directionsEn:
      "Take the stairs on your right to the third floor, turn right, and pass the Faculty Restrooms, the Dean's Office, and the Vice Dean's Office; Dr. Mayar El-Sayed's office is next.",
    directionsAr:
      'اصعد السلم على يمينك إلى الدور الثالث، واتجه يمينًا وتجاوز دورات المياه ومكتب العميدة ومكتب الوكيلة، وستجد مكتب الدكتورة ميار السيد بعدها.',
    landmarks: 'Office of the Vice Dean, Office of the Dean',
    additionalInfo: 'College Secretary: Dr. Mayar El-Sayed.',
    keywords: ['secretary', 'college secretary', 'mayar', 'ميار السيد', 'أمين الكلية', 'سكرتير'],
  },
];
