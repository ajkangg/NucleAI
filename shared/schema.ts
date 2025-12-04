import { z } from "zod";

// NRC Safety Analysis Report Chapters based on NUREG-0800 Standard Review Plan
export const NRC_CHAPTERS = [
  { id: 1, title: "Introduction and General Description of Plant", shortTitle: "Introduction" },
  { id: 2, title: "Site Characteristics", shortTitle: "Site Characteristics" },
  { id: 3, title: "Design of Structures, Components, Equipment, and Systems", shortTitle: "Structural Design" },
  { id: 4, title: "Reactor", shortTitle: "Reactor Design" },
  { id: 5, title: "Reactor Coolant System and Connected Systems", shortTitle: "Coolant Systems" },
  { id: 6, title: "Engineered Safety Features", shortTitle: "Safety Features" },
  { id: 7, title: "Instrumentation and Controls", shortTitle: "I&C Systems" },
  { id: 8, title: "Electric Power", shortTitle: "Electric Power" },
  { id: 9, title: "Auxiliary Systems", shortTitle: "Auxiliary Systems" },
  { id: 10, title: "Steam and Power Conversion System", shortTitle: "Steam Systems" },
  { id: 11, title: "Radioactive Waste Management", shortTitle: "Waste Management" },
  { id: 12, title: "Radiation Protection", shortTitle: "Radiation Protection" },
  { id: 13, title: "Conduct of Operations", shortTitle: "Operations" },
  { id: 14, title: "Initial Test Program and ITAAC", shortTitle: "Testing Program" },
  { id: 15, title: "Accident Analyses", shortTitle: "Accident Analysis" },
  { id: 16, title: "Technical Specifications", shortTitle: "Tech Specs" },
  { id: 17, title: "Quality Assurance", shortTitle: "Quality Assurance" },
  { id: 18, title: "Human Factors Engineering", shortTitle: "Human Factors" },
  { id: 19, title: "Probabilistic Risk Assessment", shortTitle: "Risk Assessment" },
] as const;

// Section status enum
export const SectionStatus = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  NEEDS_REVIEW: "needs_review",
} as const;

export type SectionStatusType = typeof SectionStatus[keyof typeof SectionStatus];

// Section schema
export const sectionSchema = z.object({
  id: z.string(),
  chapterId: z.number(),
  title: z.string(),
  content: z.string().default(""),
  guidance: z.string().optional(),
  regulatoryBasis: z.string().optional(),
  status: z.enum(["not_started", "in_progress", "completed", "needs_review"]).default("not_started"),
  requiredFields: z.array(z.string()).optional(),
  validationErrors: z.array(z.string()).optional(),
});

export type Section = z.infer<typeof sectionSchema>;

// Chapter schema
export const chapterSchema = z.object({
  id: z.number(),
  title: z.string(),
  shortTitle: z.string(),
  description: z.string().optional(),
  sections: z.array(sectionSchema).default([]),
  status: z.enum(["not_started", "in_progress", "completed", "needs_review"]).default("not_started"),
  completionPercentage: z.number().min(0).max(100).default(0),
});

export type Chapter = z.infer<typeof chapterSchema>;

// Report schema
export const reportSchema = z.object({
  id: z.string(),
  title: z.string(),
  facilityName: z.string(),
  docketNumber: z.string().optional(),
  applicantName: z.string(),
  reactorType: z.enum(["PWR", "BWR", "SMR", "Advanced", "Other"]).default("PWR"),
  thermalPower: z.number().optional(),
  chapters: z.array(chapterSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
  overallProgress: z.number().min(0).max(100).default(0),
});

export type Report = z.infer<typeof reportSchema>;

// Insert schemas
export const insertReportSchema = reportSchema.omit({ id: true, createdAt: true, updatedAt: true, chapters: true, overallProgress: true });
export type InsertReport = z.infer<typeof insertReportSchema>;

export const updateSectionSchema = z.object({
  content: z.string().optional(),
  status: z.enum(["not_started", "in_progress", "completed", "needs_review"]).optional(),
});
export type UpdateSection = z.infer<typeof updateSectionSchema>;

// AI Generation request
export const aiGenerateSchema = z.object({
  chapterId: z.number(),
  sectionId: z.string(),
  prompt: z.string(),
  context: z.string().optional(),
});
export type AIGenerateRequest = z.infer<typeof aiGenerateSchema>;

// Reference item schema
export const referenceSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(["NUREG", "10CFR", "Reg Guide", "SRP", "Other"]),
  description: z.string(),
  url: z.string().optional(),
  citation: z.string(),
});
export type Reference = z.infer<typeof referenceSchema>;

// Export format
export const exportFormatSchema = z.enum(["pdf", "docx"]);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

// Default sections for each chapter
export const getDefaultSectionsForChapter = (chapterId: number): Section[] => {
  const sectionTemplates: Record<number, { title: string; guidance: string; regulatoryBasis: string }[]> = {
    1: [
      { title: "1.1 Introduction", guidance: "Provide a brief description of the nuclear power plant, including its purpose and general design philosophy.", regulatoryBasis: "10 CFR 50.34(b)(1)" },
      { title: "1.2 General Plant Description", guidance: "Describe the principal design features of the plant including reactor type, thermal power, and major systems.", regulatoryBasis: "10 CFR 50.34(b)(2)" },
      { title: "1.3 Comparison with Similar Facilities", guidance: "Compare the facility design with similar licensed facilities to identify differences.", regulatoryBasis: "NUREG-0800 Section 1.3" },
      { title: "1.4 Identification of Agents and Contractors", guidance: "Identify all principal contractors and agents involved in the design and construction.", regulatoryBasis: "10 CFR 50.34(b)(6)(ii)" },
      { title: "1.5 Requirements for Further Technical Information", guidance: "Identify any areas where additional technical information may be required.", regulatoryBasis: "10 CFR 50.34(b)(6)(iii)" },
      { title: "1.6 Material Incorporated by Reference", guidance: "List all documents incorporated by reference in the safety analysis report.", regulatoryBasis: "10 CFR 50.34(b)(6)(iv)" },
    ],
    2: [
      { title: "2.1 Geography and Demography", guidance: "Describe the site location, surrounding area, and population distribution.", regulatoryBasis: "10 CFR 100.20" },
      { title: "2.2 Nearby Industrial, Transportation, and Military Facilities", guidance: "Identify potential external hazards from nearby facilities.", regulatoryBasis: "10 CFR 100.20(b)" },
      { title: "2.3 Meteorology", guidance: "Provide meteorological data including wind patterns, precipitation, and atmospheric dispersion characteristics.", regulatoryBasis: "10 CFR 100.21(c)" },
      { title: "2.4 Hydrologic Engineering", guidance: "Describe site hydrology including flooding potential, groundwater, and water supply.", regulatoryBasis: "10 CFR 100.20(c)" },
      { title: "2.5 Geology, Seismology, and Geotechnical Engineering", guidance: "Characterize site geology, seismic hazards, and soil properties.", regulatoryBasis: "10 CFR 100.23" },
    ],
    3: [
      { title: "3.1 Conformance with NRC General Design Criteria", guidance: "Demonstrate compliance with applicable General Design Criteria in Appendix A to 10 CFR 50.", regulatoryBasis: "10 CFR 50 Appendix A" },
      { title: "3.2 Classification of Structures, Systems, and Components", guidance: "Classify SSCs according to safety significance using seismic and quality group classifications.", regulatoryBasis: "Regulatory Guide 1.29" },
      { title: "3.3 Wind and Tornado Loadings", guidance: "Describe design bases for wind and tornado protection.", regulatoryBasis: "Regulatory Guide 1.76" },
      { title: "3.4 Water Level (Flood) Design", guidance: "Describe flood protection measures and design bases.", regulatoryBasis: "Regulatory Guide 1.102" },
      { title: "3.5 Missile Protection", guidance: "Describe protection against internally and externally generated missiles.", regulatoryBasis: "GDC 4" },
      { title: "3.6 Protection Against Dynamic Effects", guidance: "Describe protection against pipe breaks and other dynamic effects.", regulatoryBasis: "GDC 4" },
      { title: "3.7 Seismic Design", guidance: "Describe the seismic design approach and analysis methods.", regulatoryBasis: "10 CFR 50 Appendix S" },
      { title: "3.8 Design of Seismic Category I Structures", guidance: "Describe the design of all seismic Category I structures.", regulatoryBasis: "NUREG-0800 Section 3.8" },
      { title: "3.9 Mechanical Systems and Components", guidance: "Describe the design of mechanical systems and components.", regulatoryBasis: "NUREG-0800 Section 3.9" },
    ],
    4: [
      { title: "4.1 Summary Description", guidance: "Provide a summary description of the mechanical, nuclear, and thermal-hydraulic design of the reactor.", regulatoryBasis: "GDC 10" },
      { title: "4.2 Fuel System Design", guidance: "Describe the fuel assembly design including materials, dimensions, and performance characteristics.", regulatoryBasis: "GDC 10, NUREG-0800 Section 4.2" },
      { title: "4.3 Nuclear Design", guidance: "Describe the nuclear design including core physics, reactivity control, and power distribution.", regulatoryBasis: "GDC 11, 12, 13, 20, 25, 26, 27, 28" },
      { title: "4.4 Thermal and Hydraulic Design", guidance: "Describe the thermal-hydraulic design including DNBR, core flow, and heat transfer.", regulatoryBasis: "GDC 10" },
      { title: "4.5 Reactor Materials", guidance: "Describe reactor vessel and internals materials and their properties.", regulatoryBasis: "GDC 14, 31" },
      { title: "4.6 Functional Design of Reactivity Control Systems", guidance: "Describe the functional design of all reactivity control systems.", regulatoryBasis: "GDC 23, 25, 26, 27, 28, 29" },
    ],
    5: [
      { title: "5.1 Summary Description", guidance: "Provide a summary description of the reactor coolant system and connected systems.", regulatoryBasis: "GDC 14, 15, 30, 31, 32" },
      { title: "5.2 Integrity of Reactor Coolant Pressure Boundary", guidance: "Describe the RCPB design including materials, fabrication, and ISI requirements.", regulatoryBasis: "GDC 14, 15, 30, 31, 32" },
      { title: "5.3 Reactor Vessel", guidance: "Describe the reactor vessel design, materials, and fabrication.", regulatoryBasis: "GDC 14, 31, 32" },
      { title: "5.4 Component and Subsystem Design", guidance: "Describe the design of RCS components including pumps, piping, and valves.", regulatoryBasis: "GDC 1, 2, 4, 14, 15" },
    ],
    6: [
      { title: "6.1 Engineered Safety Feature Materials", guidance: "Describe materials used in engineered safety features.", regulatoryBasis: "GDC 1, 4, 14, 35, 41" },
      { title: "6.2 Containment Systems", guidance: "Describe the containment structure and systems.", regulatoryBasis: "GDC 16, 38, 50, 51, 52, 53, 54, 55, 56, 57" },
      { title: "6.3 Emergency Core Cooling System", guidance: "Describe the ECCS design and performance.", regulatoryBasis: "GDC 35, 36, 37" },
      { title: "6.4 Habitability Systems", guidance: "Describe control room habitability systems.", regulatoryBasis: "GDC 19" },
      { title: "6.5 Fission Product Removal and Control Systems", guidance: "Describe systems for fission product control.", regulatoryBasis: "GDC 41, 42, 43" },
      { title: "6.6 Inservice Inspection of Class 2 and 3 Components", guidance: "Describe ISI program for Class 2 and 3 components.", regulatoryBasis: "10 CFR 50.55a" },
    ],
    7: [
      { title: "7.1 Introduction", guidance: "Provide an overview of the instrumentation and control systems.", regulatoryBasis: "GDC 13, 20, 21, 22, 23, 24" },
      { title: "7.2 Reactor Trip System", guidance: "Describe the reactor trip system design and functionality.", regulatoryBasis: "GDC 20, 21, 22, 23, 29" },
      { title: "7.3 Engineered Safety Feature Systems", guidance: "Describe I&C for engineered safety feature actuation.", regulatoryBasis: "GDC 20, 21, 22, 23, 24" },
      { title: "7.4 Systems Required for Safe Shutdown", guidance: "Describe safe shutdown systems instrumentation.", regulatoryBasis: "GDC 19, 34, 35" },
      { title: "7.5 Information Systems Important to Safety", guidance: "Describe displays and information systems.", regulatoryBasis: "GDC 13, 19" },
      { title: "7.6 Interlock Systems Important to Safety", guidance: "Describe safety-related interlock systems.", regulatoryBasis: "GDC 13" },
      { title: "7.7 Control Systems", guidance: "Describe non-safety control systems.", regulatoryBasis: "GDC 24" },
    ],
    8: [
      { title: "8.1 Introduction", guidance: "Provide an overview of the electric power systems.", regulatoryBasis: "GDC 17, 18" },
      { title: "8.2 Offsite Power System", guidance: "Describe the connection to offsite power sources.", regulatoryBasis: "GDC 17" },
      { title: "8.3 Onsite Power Systems", guidance: "Describe onsite AC and DC power systems.", regulatoryBasis: "GDC 17, 18" },
    ],
    9: [
      { title: "9.1 Fuel Storage and Handling", guidance: "Describe fuel storage and handling systems.", regulatoryBasis: "GDC 61, 62, 63" },
      { title: "9.2 Water Systems", guidance: "Describe essential and non-essential water systems.", regulatoryBasis: "GDC 2, 4, 5, 44, 45, 46" },
      { title: "9.3 Process Auxiliaries", guidance: "Describe compressed air and other process systems.", regulatoryBasis: "GDC 1, 2" },
      { title: "9.4 Air Conditioning, Heating, Cooling, and Ventilation Systems", guidance: "Describe HVAC systems.", regulatoryBasis: "GDC 2, 4, 17, 19, 60" },
      { title: "9.5 Other Auxiliary Systems", guidance: "Describe fire protection, communications, and lighting systems.", regulatoryBasis: "GDC 3, 19, 10 CFR 50.48" },
    ],
    10: [
      { title: "10.1 Summary Description", guidance: "Provide a summary of the steam and power conversion system.", regulatoryBasis: "GDC 4" },
      { title: "10.2 Turbine-Generator", guidance: "Describe the turbine-generator and associated systems.", regulatoryBasis: "GDC 4" },
      { title: "10.3 Main Steam Supply System", guidance: "Describe the main steam system design.", regulatoryBasis: "GDC 4, 34" },
      { title: "10.4 Other Features of Steam and Power Conversion System", guidance: "Describe condensate, feedwater, and other systems.", regulatoryBasis: "GDC 4, 44, 45, 46" },
    ],
    11: [
      { title: "11.1 Source Terms", guidance: "Describe radioactive source terms.", regulatoryBasis: "10 CFR 20, 10 CFR 50 Appendix I" },
      { title: "11.2 Liquid Waste Management Systems", guidance: "Describe liquid radioactive waste processing.", regulatoryBasis: "10 CFR 20, 10 CFR 50 Appendix I, GDC 60" },
      { title: "11.3 Gaseous Waste Management Systems", guidance: "Describe gaseous radioactive waste processing.", regulatoryBasis: "10 CFR 20, 10 CFR 50 Appendix I, GDC 60" },
      { title: "11.4 Solid Waste Management Systems", guidance: "Describe solid radioactive waste processing.", regulatoryBasis: "10 CFR 20, 10 CFR 61, GDC 60" },
      { title: "11.5 Process and Effluent Radiological Monitoring", guidance: "Describe radiation monitoring systems.", regulatoryBasis: "GDC 63, 64" },
    ],
    12: [
      { title: "12.1 Ensuring That Occupational Radiation Exposures Are ALARA", guidance: "Describe the ALARA program.", regulatoryBasis: "10 CFR 20.1101" },
      { title: "12.2 Radiation Sources", guidance: "Describe radiation sources and dose rates.", regulatoryBasis: "10 CFR 20" },
      { title: "12.3 Radiation Protection Design Features", guidance: "Describe shielding and design features.", regulatoryBasis: "10 CFR 20, GDC 61" },
      { title: "12.4 Dose Assessment", guidance: "Provide dose assessment for workers.", regulatoryBasis: "10 CFR 20" },
      { title: "12.5 Health Physics Facilities and Equipment", guidance: "Describe health physics facilities.", regulatoryBasis: "10 CFR 20" },
    ],
    13: [
      { title: "13.1 Organizational Structure of Applicant", guidance: "Describe the organizational structure.", regulatoryBasis: "10 CFR 50.34(b)(6)(i)" },
      { title: "13.2 Training", guidance: "Describe the training program.", regulatoryBasis: "10 CFR 50.120, 10 CFR 55" },
      { title: "13.3 Emergency Planning", guidance: "Describe the emergency planning program.", regulatoryBasis: "10 CFR 50.47, 10 CFR 50 Appendix E" },
      { title: "13.4 Operational Review", guidance: "Describe operational review processes.", regulatoryBasis: "10 CFR 50.34(b)(6)(ii)" },
      { title: "13.5 Plant Procedures", guidance: "Describe procedure development and control.", regulatoryBasis: "10 CFR 50.34(b)(6)(iv)" },
      { title: "13.6 Physical Security", guidance: "Describe the physical security program.", regulatoryBasis: "10 CFR 73" },
    ],
    14: [
      { title: "14.1 Specific Information to be Included in Preliminary Safety Analysis Reports", guidance: "Describe the initial test program overview.", regulatoryBasis: "Regulatory Guide 1.68" },
      { title: "14.2 Initial Plant Test Program", guidance: "Describe preoperational and startup testing.", regulatoryBasis: "Regulatory Guide 1.68" },
      { title: "14.3 Inspections, Tests, Analyses, and Acceptance Criteria", guidance: "Describe ITAAC for design certification.", regulatoryBasis: "10 CFR 52.47(b)(1)" },
    ],
    15: [
      { title: "15.1 Increase in Heat Removal by the Secondary System", guidance: "Analyze events increasing secondary heat removal.", regulatoryBasis: "GDC 10, 15, 26" },
      { title: "15.2 Decrease in Heat Removal by the Secondary System", guidance: "Analyze events decreasing secondary heat removal.", regulatoryBasis: "GDC 10, 15, 26" },
      { title: "15.3 Decrease in Reactor Coolant System Flow Rate", guidance: "Analyze flow reduction events.", regulatoryBasis: "GDC 10, 15, 26" },
      { title: "15.4 Reactivity and Power Distribution Anomalies", guidance: "Analyze reactivity events.", regulatoryBasis: "GDC 10, 20, 25, 26, 28" },
      { title: "15.5 Increase in Reactor Coolant Inventory", guidance: "Analyze inventory increase events.", regulatoryBasis: "GDC 10, 15" },
      { title: "15.6 Decrease in Reactor Coolant Inventory", guidance: "Analyze LOCAs and other inventory loss events.", regulatoryBasis: "GDC 35, 10 CFR 50.46" },
      { title: "15.7 Radioactive Release from a Subsystem or Component", guidance: "Analyze radioactive release events.", regulatoryBasis: "10 CFR 100" },
      { title: "15.8 Anticipated Transients Without Scram", guidance: "Analyze ATWS events.", regulatoryBasis: "10 CFR 50.62" },
    ],
    16: [
      { title: "16.1 Technical Specifications", guidance: "Provide the proposed technical specifications.", regulatoryBasis: "10 CFR 50.36" },
      { title: "16.2 Design Reliability Assurance Program", guidance: "Describe the D-RAP if applicable.", regulatoryBasis: "10 CFR 52.47" },
    ],
    17: [
      { title: "17.1 Quality Assurance During Design and Construction", guidance: "Describe the QA program for design and construction.", regulatoryBasis: "10 CFR 50 Appendix B" },
      { title: "17.2 Quality Assurance During the Operations Phase", guidance: "Describe the operational QA program.", regulatoryBasis: "10 CFR 50 Appendix B" },
      { title: "17.3 Quality Assurance Program Description", guidance: "Provide the QAPD.", regulatoryBasis: "10 CFR 50 Appendix B" },
      { title: "17.4 Reliability Assurance Program", guidance: "Describe the reliability assurance program.", regulatoryBasis: "NUREG-0800 Section 17.4" },
      { title: "17.5 Quality Assurance Program Description - Design Certification", guidance: "Describe QA for design certification.", regulatoryBasis: "10 CFR 52.47" },
    ],
    18: [
      { title: "18.1 Human Factors Engineering Program Management", guidance: "Describe HFE program management.", regulatoryBasis: "NUREG-0711" },
      { title: "18.2 Operating Experience Review", guidance: "Describe operating experience review.", regulatoryBasis: "NUREG-0711" },
      { title: "18.3 Functional Requirements Analysis and Function Allocation", guidance: "Describe function analysis and allocation.", regulatoryBasis: "NUREG-0711" },
      { title: "18.4 Task Analysis", guidance: "Describe task analysis.", regulatoryBasis: "NUREG-0711" },
      { title: "18.5 Staffing and Qualifications", guidance: "Describe staffing analysis.", regulatoryBasis: "NUREG-0711" },
      { title: "18.6 Human-System Interface Design", guidance: "Describe HSI design.", regulatoryBasis: "NUREG-0711, NUREG-0700" },
      { title: "18.7 Procedure Development", guidance: "Describe procedure development.", regulatoryBasis: "NUREG-0711" },
      { title: "18.8 Training Program Development", guidance: "Describe training development.", regulatoryBasis: "NUREG-0711" },
      { title: "18.9 Human Factors Verification and Validation", guidance: "Describe HFE V&V.", regulatoryBasis: "NUREG-0711" },
    ],
    19: [
      { title: "19.1 Probabilistic Risk Assessment", guidance: "Describe the PRA scope and methodology.", regulatoryBasis: "10 CFR 52.47(a)(27), Regulatory Guide 1.200" },
      { title: "19.2 Severe Accident Evaluations", guidance: "Describe severe accident evaluations.", regulatoryBasis: "10 CFR 52.47(a)(23)" },
    ],
  };

  const sections = sectionTemplates[chapterId] || [];
  return sections.map((s, idx) => ({
    id: `${chapterId}-${idx + 1}`,
    chapterId,
    title: s.title,
    content: "",
    guidance: s.guidance,
    regulatoryBasis: s.regulatoryBasis,
    status: "not_started" as SectionStatusType,
  }));
};

// Reference library data
export const REFERENCE_LIBRARY: Reference[] = [
  // NUREG documents
  { id: "nureg-0800", title: "NUREG-0800 Standard Review Plan", category: "NUREG", description: "Standard Review Plan for the Review of Safety Analysis Reports for Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0800/", citation: "NUREG-0800, Rev. 3" },
  { id: "nureg-0711", title: "NUREG-0711 Human Factors Engineering Program Review Model", category: "NUREG", description: "Human Factors Engineering Program Review Model", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0711/", citation: "NUREG-0711, Rev. 3" },
  { id: "nureg-0700", title: "NUREG-0700 Human-System Interface Design Review Guidelines", category: "NUREG", description: "Human-System Interface Design Review Guidelines", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0700/", citation: "NUREG-0700, Rev. 3" },
  { id: "nureg-1793", title: "NUREG-1793 Final Safety Evaluation Report (AP1000)", category: "NUREG", description: "Final Safety Evaluation Report Related to Certification of the AP1000 Standard Design", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr1793/", citation: "NUREG-1793" },
  
  // 10 CFR regulations
  { id: "10cfr50", title: "10 CFR 50 - Domestic Licensing", category: "10CFR", description: "Domestic Licensing of Production and Utilization Facilities", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part050/", citation: "10 CFR Part 50" },
  { id: "10cfr52", title: "10 CFR 52 - Licenses, Certifications, and Approvals", category: "10CFR", description: "Licenses, Certifications, and Approvals for Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part052/", citation: "10 CFR Part 52" },
  { id: "10cfr100", title: "10 CFR 100 - Reactor Site Criteria", category: "10CFR", description: "Reactor Site Criteria", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part100/", citation: "10 CFR Part 100" },
  { id: "10cfr20", title: "10 CFR 20 - Standards for Protection Against Radiation", category: "10CFR", description: "Standards for Protection Against Radiation", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part020/", citation: "10 CFR Part 20" },
  { id: "10cfr50appA", title: "10 CFR 50 Appendix A - General Design Criteria", category: "10CFR", description: "General Design Criteria for Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part050/part050-appa.html", citation: "10 CFR 50 Appendix A" },
  { id: "10cfr50appB", title: "10 CFR 50 Appendix B - Quality Assurance Criteria", category: "10CFR", description: "Quality Assurance Criteria for Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/cfr/part050/part050-appb.html", citation: "10 CFR 50 Appendix B" },
  
  // Regulatory Guides
  { id: "rg1.29", title: "Regulatory Guide 1.29 - Seismic Design Classification", category: "Reg Guide", description: "Seismic Design Classification", url: "https://www.nrc.gov/reading-rm/doc-collections/reg-guides/power-reactors/rg/01-029/", citation: "RG 1.29, Rev. 5" },
  { id: "rg1.68", title: "Regulatory Guide 1.68 - Initial Test Programs", category: "Reg Guide", description: "Initial Test Programs for Water-Cooled Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/reg-guides/power-reactors/rg/01-068/", citation: "RG 1.68, Rev. 4" },
  { id: "rg1.76", title: "Regulatory Guide 1.76 - Design-Basis Tornado", category: "Reg Guide", description: "Design-Basis Tornado and Tornado Missiles for Nuclear Power Plants", url: "https://www.nrc.gov/reading-rm/doc-collections/reg-guides/power-reactors/rg/01-076/", citation: "RG 1.76, Rev. 1" },
  { id: "rg1.200", title: "Regulatory Guide 1.200 - PRA Technical Adequacy", category: "Reg Guide", description: "An Approach for Determining the Technical Adequacy of PRA", url: "https://www.nrc.gov/reading-rm/doc-collections/reg-guides/power-reactors/rg/01-200/", citation: "RG 1.200, Rev. 3" },
  
  // Standard Review Plan sections
  { id: "srp2.1", title: "SRP Section 2.1 - Geography and Demography", category: "SRP", description: "Geography and Demography", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0800/ch2/", citation: "NUREG-0800 Section 2.1" },
  { id: "srp4.2", title: "SRP Section 4.2 - Fuel System Design", category: "SRP", description: "Fuel System Design", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0800/ch4/", citation: "NUREG-0800 Section 4.2" },
  { id: "srp15", title: "SRP Chapter 15 - Transient and Accident Analysis", category: "SRP", description: "Transient and Accident Analysis", url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr0800/ch15/", citation: "NUREG-0800 Chapter 15" },
];

// User schema (keeping from original)
export const users = {
  id: "varchar",
  username: "text",
  password: "text",
};

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
