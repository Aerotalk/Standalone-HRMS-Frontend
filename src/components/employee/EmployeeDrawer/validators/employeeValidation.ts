import { z } from 'zod';

export const documentSchema = z.object({
  id: z.string().optional(),
  documentCategory: z.string().min(1, 'Category is required'),
  documentName: z.string().min(1, 'Document name is required'),
  fileUrl: z.any().optional(), // Using any for File/Blob upload objects for now
  expiryDate: z.string().optional(),
});

export const educationSchema = z.object({
  id: z.string().optional(),
  degree: z.string().optional(),
  qualification: z.string().optional(),
  institution: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  startYear: z.string().optional(),
  endYear: z.string().optional(),
  grade: z.string().optional(),
});

export const familySchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  relationship: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  dependent: z.boolean().optional(),
  nominee: z.boolean().optional(),
  nomineePercentage: z.number().optional(),
  phone: z.string().optional(),
});

const baseEmployeeFormSchema = z.object({
  // Tab 1 - Basic Info - Personal
  firstName: z.string().min(1, 'First Name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last Name is required'),
  workEmail: z.string().email('Invalid email format').min(1, 'Work Email is required'),
  phone: z.string().min(1, 'Phone is required'),
  alternatePhone: z.string().optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  maritalStatus: z.string().optional().or(z.literal('')),
  bloodGroup: z.string().optional().or(z.literal('')),
  nationality: z.string().optional().or(z.literal('')),
  profilePhoto: z.any().optional(),
  
  // Tab 1 - Basic Info - Employment
  dateOfJoining: z.string().optional().or(z.literal('')),
  employmentType: z.string().optional().or(z.literal('')),
  companyId: z.string().optional().or(z.literal('')),
  departmentId: z.string().optional().or(z.literal('')),
  designationId: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  grade: z.string().optional().or(z.literal('')),
  reportingManagerId: z.string().optional().or(z.literal('')),
  hrManagerId: z.string().optional().or(z.literal('')),
  weeklyOff: z.string().optional().or(z.literal('')),
  fatherName: z.string().optional(),
  noticePeriodDays: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().min(0, 'Notice Period cannot be negative').optional()),

  // Tab 2 - Address
  sameAsPresentAddress: z.boolean().default(false),
  
  presentCountry: z.string().optional(),
  presentState: z.string().optional(),
  presentCity: z.string().optional(),
  presentAddressLine1: z.string().optional(),
  presentAddressLine2: z.string().optional(),
  presentPinCode: z.string().optional(),
  presentPhone: z.string().optional(),

  permanentCountry: z.string().optional(),
  permanentState: z.string().optional(),
  permanentCity: z.string().optional(),
  permanentAddressLine1: z.string().optional(),
  permanentAddressLine2: z.string().optional(),
  permanentPinCode: z.string().optional(),
  permanentPhone: z.string().optional(),

  // Tab 3 - Emergency Contact
  emergencyContactName: z.string().optional(),
  emergencyRelationship: z.string().optional(),
  emergencyPhone: z.string().optional(),
  emergencyAlternatePhone: z.string().optional(),
  emergencyEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  emergencyAddress: z.string().optional(),
  emergencyPrimaryContact: z.boolean().default(true),

  // Tab 4 - Statutory Details
  panNumber: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  uan: z.string().optional(),
  pfNumber: z.string().optional(),
  esiNumber: z.string().optional(),
  passportNumber: z.string().optional(),
  passportExpiry: z.string().optional(),
  voterId: z.string().optional(),
  drivingLicense: z.string().optional(),
  drivingLicenseExpiry: z.string().optional(),
  pfApplicable: z.boolean().default(false),
  esiApplicable: z.boolean().default(false),
  taxRegime: z.string().optional(),

  // Tab 5 - Bank Details
  bankName: z.string().optional(),
  branchName: z.string().optional(),
  accountNumber: z.string().optional(),
  confirmAccountNumber: z.string().optional(),
  ifscCode: z.string().optional(),
  accountType: z.string().optional(),
  accountHolderName: z.string().optional(),
  paymentMode: z.string().optional(),
  primaryAccount: z.boolean().default(true),

  // Tab 6 - Documents
  documents: z.array(documentSchema).optional(),

  // Tab 7 - Position Change
  positionChangeType: z.string().optional(),
  positionChangeEffectiveDate: z.string().optional(),
  positionChangeDepartmentId: z.string().optional(),
  positionChangeDesignationId: z.string().optional(),
  positionChangeGrade: z.string().optional(),
  positionChangeLocation: z.string().optional(),
  positionChangeReportingManagerId: z.string().optional(),
  positionChangeRemarks: z.string().optional(),

  // Tab 8 - Separation / Exit
  separationType: z.string().optional(),
  resignationDate: z.string().optional(),
  lastWorkingDate: z.string().optional(),
  exitNoticePeriod: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
  separationReason: z.string().optional(),
  exitInterview: z.boolean().default(false),
  separationRemarks: z.string().optional(),

  // Tab 9 - Salary Revision
  revisionType: z.string().optional(),
  revisionEffectiveDate: z.string().optional(),
  revisionAnnualCTC: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
  revisionIncrementPercentage: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
  revisionSalaryComponents: z.array(z.object({
    componentName: z.string().min(1, 'Name is required'),
    type: z.string().min(1, 'Type is required'),
    percentage: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
    amount: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional())
  })).optional(),
  revisionReason: z.string().optional(),

  // Tab 10 - Education
  educations: z.array(educationSchema).optional(),

  // Tab 11 - Family / Nominee
  families: z.array(familySchema).optional(),

  // Tab 12 - Employment Contract
  contractType: z.string().optional(),
  contractStartDate: z.string().optional(),
  contractEndDate: z.string().optional(),
  contractAnnualCTC: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
  contractNoticePeriod: z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().optional()),
  contractTerms: z.string().optional(),
  signedContractUpload: z.any().optional(),

  // Meta fields
  employmentStatus: z.string().default('ACTIVE'),
});

function calculateAgeYears(dobStr: string, refDate: Date): number {
  const dob = new Date(dobStr);
  let age = refDate.getFullYear() - dob.getFullYear();
  const m = refDate.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export const employeeFormSchema = baseEmployeeFormSchema
  .refine(data => {
    if (!data.dateOfBirth) return true;
    const dob = new Date(data.dateOfBirth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dob < today;
  }, {
    message: "Date of Birth must be in the past",
    path: ["dateOfBirth"]
  })
  .refine(data => {
    if (!data.dateOfBirth || !data.dateOfJoining) return true;
    return new Date(data.dateOfBirth) < new Date(data.dateOfJoining);
  }, {
    message: "Date of Birth must be earlier than Date of Joining",
    path: ["dateOfBirth"]
  })
  .refine(data => {
    if (!data.dateOfBirth) return true;
    const ref = data.dateOfJoining ? new Date(data.dateOfJoining) : new Date();
    return calculateAgeYears(data.dateOfBirth, ref) >= 18;
  }, {
    message: "Employee must be at least 18 years old",
    path: ["dateOfBirth"]
  })
  .refine(data => !data.confirmAccountNumber || data.accountNumber === data.confirmAccountNumber, {
    message: "Account numbers don't match",
    path: ["confirmAccountNumber"]
  })
  .refine(data => {
    if (!data.revisionSalaryComponents || data.revisionAnnualCTC === undefined || data.revisionAnnualCTC === null) return true;
    let totalEarnings = 0;
    data.revisionSalaryComponents.forEach(c => {
      if (c.type === 'EARNING') {
        if (c.amount) totalEarnings += c.amount;
        else if (c.percentage) totalEarnings += (data.revisionAnnualCTC! * c.percentage) / 100;
      }
    });
    return totalEarnings <= data.revisionAnnualCTC;
  }, {
    message: "Total earnings cannot exceed Annual CTC",
    path: ["revisionAnnualCTC"]
  });

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;

export const createEmployeeFormSchema = employeeFormSchema;
