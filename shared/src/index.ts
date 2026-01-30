// =====================================================
// IDental Copilot - Shared Types
// =====================================================

// =====================================================
// Patient & Case Types
// =====================================================

export interface Patient {
    id: string;
    externalId?: string; // Reference ID from clinic's system
    createdAt: Date;
    updatedAt: Date;
}

export interface Case {
    id: string;
    patientId: string;
    dentistId: string;
    status: CaseStatus;
    photos: CasePhoto[];
    measurements?: OcclusionMeasurements;
    symptoms?: SymptomChecklist;
    correlations?: PatternCorrelation[];
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export type CaseStatus =
    | 'draft'           // Photos being uploaded
    | 'processing'      // ML analysis in progress
    | 'review'          // Ready for dentist review
    | 'completed'       // Report finalized
    | 'archived';

// =====================================================
// Photo Types
// =====================================================

export interface CasePhoto {
    id: string;
    caseId: string;
    type: PhotoType;
    originalUrl: string;
    processedUrl?: string;
    thumbnailUrl?: string;
    qualityScore?: PhotoQualityScore;
    landmarks?: LandmarkDetection;
    annotations?: PhotoAnnotation[];
    uploadedAt: Date;
}

export type PhotoType =
    | 'frontal_bite'      // Teeth in occlusion, front view
    | 'right_lateral'     // Right side view
    | 'left_lateral'      // Left side view
    | 'upper_arch'        // Mirror shot of upper arch
    | 'lower_arch'        // Mirror shot of lower arch
    | 'open_bite'         // Maximum opening
    | 'extraoral_front'   // Face front
    | 'extraoral_profile' // Face profile
    | 'other';

export interface PhotoQualityScore {
    overall: number;          // 0-100
    sharpness: number;        // 0-100
    brightness: number;       // 0-100
    focusArea: number;        // 0-1 (% of image in focus)
    angleValid: boolean;
    issues: PhotoQualityIssue[];
    passed: boolean;
}

export type PhotoQualityIssue =
    | 'too_blurry'
    | 'too_dark'
    | 'too_bright'
    | 'wrong_angle'
    | 'teeth_not_visible'
    | 'partial_occlusion';

export interface PhotoGuide {
    type: PhotoType;
    title: string;
    description: string;
    exampleImageUrl: string;
    arOverlayUrl?: string;
    tips: string[];
}

// =====================================================
// Landmark Detection
// =====================================================

export interface LandmarkDetection {
    photoId: string;
    landmarks: Landmark[];
    confidence: number;
    processingTimeMs: number;
}

export interface Landmark {
    type: LandmarkType;
    x: number;           // Normalized 0-1
    y: number;           // Normalized 0-1
    confidence: number;  // 0-1
}

export type LandmarkType =
    | 'upper_midline'
    | 'lower_midline'
    | 'upper_incisal_edge'
    | 'lower_incisal_edge'
    | 'right_canine_tip'
    | 'left_canine_tip'
    | 'right_molar_cusp'
    | 'left_molar_cusp'
    | 'gumline_upper'
    | 'gumline_lower';

// =====================================================
// Measurements
// =====================================================

export interface OcclusionMeasurements {
    caseId: string;
    overjet: Measurement;
    overbite: Measurement;
    midlineDeviation: MidlineDeviation;
    maxOpening?: Measurement;
    interincisalAngle?: Measurement;
    curveOfSpee?: Measurement;
    wearFacets?: WearFacetDetection[];
    contactPoints?: ContactPoint[];
    calculatedAt: Date;
}

export interface Measurement {
    value: number;
    unit: 'mm' | 'degrees' | 'percent';
    confidence: number;        // 0-1
    normalRange: {
        min: number;
        max: number;
    };
    status: MeasurementStatus;
}

export type MeasurementStatus =
    | 'within_range'
    | 'slightly_outside'
    | 'review_recommended';

export interface MidlineDeviation {
    value: number;
    unit: 'mm';
    direction: 'left' | 'right' | 'centered';
    confidence: number;
    status: MeasurementStatus;
}

export interface WearFacetDetection {
    toothNumber: number;      // Universal numbering (1-32)
    surface: 'occlusal' | 'incisal' | 'buccal' | 'lingual';
    severity: 'mild' | 'moderate' | 'severe';
    boundingBox: BoundingBox;
}

export interface ContactPoint {
    location: { x: number; y: number };
    intensity: 'light' | 'normal' | 'heavy';
    toothNumbers: [number, number]; // Upper and lower tooth
}

export interface BoundingBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

// =====================================================
// Symptoms
// =====================================================

export interface SymptomChecklist {
    caseId: string;
    pain: PainSymptoms;
    functional: FunctionalSymptoms;
    habits: HabitSymptoms;
    history: PatientHistory;
    additionalNotes?: string;
    completedAt: Date;
}

export interface PainSymptoms {
    jawPain: SymptomEntry & { side?: 'left' | 'right' | 'both' };
    headaches: SymptomEntry & { location?: string; timing?: string };
    toothSensitivity: SymptomEntry;
    neckPain: SymptomEntry;
    earPain: SymptomEntry;
}

export interface FunctionalSymptoms {
    clicking: SymptomEntry & { side?: 'left' | 'right' | 'both'; when?: string };
    popping: SymptomEntry & { side?: 'left' | 'right' | 'both' };
    locking: SymptomEntry;
    limitedOpening: SymptomEntry & { estimatedMm?: number };
    deviationOnOpening: SymptomEntry & { direction?: 'left' | 'right' };
    difficultyChewing: SymptomEntry;
}

export interface HabitSymptoms {
    clenching: SymptomEntry & { when?: string };
    grinding: SymptomEntry & { partnerReports?: boolean };
    nailBiting: SymptomEntry;
    gumChewing: SymptomEntry & { frequency?: string };
    penChewing: SymptomEntry;
}

export interface PatientHistory {
    previousTrauma: SymptomEntry & { description?: string };
    previousOrthodontics: SymptomEntry & { completedYear?: string };
    previousSplintTherapy: SymptomEntry;
    previousTmjTreatment: SymptomEntry & { description?: string };
}

export interface SymptomEntry {
    present: boolean;
    intensity?: number;    // 1-10
    frequency?: 'rarely' | 'sometimes' | 'often' | 'always';
    duration?: string;
}

// =====================================================
// Pattern Correlation (Advisory, Not Diagnostic)
// =====================================================

export interface PatternCorrelation {
    patternId: string;
    patternName: string;
    matchScore: number;           // 0-1
    matchedSymptoms: string[];
    matchedFindings: string[];
    advisoryMessage: string;      // "Findings consistent with..." NOT "Patient has..."
    references?: ClinicalReference[];
}

export interface ClinicalReference {
    title: string;
    source: string;
    url?: string;
    year?: number;
}

// =====================================================
// Photo Annotations
// =====================================================

export interface PhotoAnnotation {
    id: string;
    type: AnnotationType;
    label: string;
    geometry: AnnotationGeometry;
    color: string;
    metadata?: Record<string, unknown>;
}

export type AnnotationType =
    | 'measurement_line'
    | 'highlight_area'
    | 'marker_point'
    | 'text_label';

export type AnnotationGeometry =
    | { type: 'line'; start: Point; end: Point }
    | { type: 'circle'; center: Point; radius: number }
    | { type: 'polygon'; points: Point[] }
    | { type: 'point'; location: Point };

export interface Point {
    x: number;
    y: number;
}

// =====================================================
// Reports
// =====================================================

export interface CaseReport {
    caseId: string;
    generatedAt: Date;
    measurements: OcclusionMeasurements;
    symptoms?: SymptomChecklist;
    correlations?: PatternCorrelation[];
    annotatedPhotos: AnnotatedPhoto[];
    dentistNotes?: string;
    disclaimer: string;
}

export interface AnnotatedPhoto {
    photoId: string;
    imageUrl: string;
    annotations: PhotoAnnotation[];
    caption?: string;
}

// =====================================================
// User Types
// =====================================================

export interface User {
    id: string;
    email: string;
    role: UserRole;
    profile: UserProfile;
    clinicId?: string;
    createdAt: Date;
}

export type UserRole = 'dentist' | 'assistant' | 'admin';

export interface UserProfile {
    firstName: string;
    lastName: string;
    title?: string;
    licenseNumber?: string;
    specialty?: string;
}

export interface Clinic {
    id: string;
    name: string;
    address?: string;
    settings: ClinicSettings;
}

export interface ClinicSettings {
    measurementUnit: 'mm' | 'inches';
    toothNumberingSystem: 'universal' | 'fdi' | 'palmer';
    reportTemplate: 'standard' | 'detailed';
    logoUrl?: string;
}

// =====================================================
// API Types
// =====================================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ApiMeta;
}

export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}

export interface ApiMeta {
    page?: number;
    limit?: number;
    total?: number;
    processingTimeMs?: number;
}

export interface PaginatedResponse<T> {
    items: T[];
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
}

// =====================================================
// ML Service Types
// =====================================================

export interface AnalysisRequest {
    caseId: string;
    photos: Array<{
        id: string;
        type: PhotoType;
        url: string;
    }>;
    analysisTypes: AnalysisType[];
}

export type AnalysisType =
    | 'quality_check'
    | 'landmark_detection'
    | 'measurements'
    | 'wear_detection'
    | 'contact_analysis';

export interface AnalysisResult {
    caseId: string;
    status: 'success' | 'partial' | 'failed';
    qualityScores?: Record<string, PhotoQualityScore>;
    landmarks?: Record<string, LandmarkDetection>;
    measurements?: OcclusionMeasurements;
    processingTimeMs: number;
    errors?: string[];
}
