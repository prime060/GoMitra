export type SupportedLanguage = 'en' | 'te' | 'hi';

export type UserRole = 'farmer' | 'paravet' | 'veterinarian' | 'admin';

export type CattleSpecies = 'indigenous_cow' | 'crossbred_cow' | 'buffalo';

export type CattleGender = 'cow' | 'bull' | 'heifer' | 'calf';

export type LactationStage = 'dry' | 'early' | 'mid' | 'late' | 'pregnant_lactating' | 'not_applicable';

export interface Profile {
  id: string;
  full_name: string;
  phone_number?: string;
  preferred_language: SupportedLanguage;
  role: UserRole;
  state: string;
  district?: string;
  mandal?: string;
  village?: string;
  created_at?: string;
}

export interface Cow {
  id: string;
  owner_id: string;
  tag_number?: string;
  name: string;
  name_en?: string;
  name_te?: string;
  name_hi?: string;
  species: CattleSpecies;
  breed: string;
  breed_en?: string;
  breed_te?: string;
  breed_hi?: string;
  gender: CattleGender;
  age_years?: number;
  date_of_birth?: string;
  lactation_stage: LactationStage;
  calving_count: number;
  photo_url?: string;
  daily_milk_yield_liters?: number;
  vaccination_status?: string;
  vaccination_status_en?: string;
  vaccination_status_te?: string;
  vaccination_status_hi?: string;
  medical_notes?: string;
  medical_notes_en?: string;
  medical_notes_te?: string;
  medical_notes_hi?: string;
  source_language?: SupportedLanguage;
  is_active: boolean;
  created_at?: string;
}

export interface HealthRecord {
  id: string;
  cow_id: string;
  recorded_by: string;
  incident_date: string;
  symptoms: string[];
  diagnosis_notes?: string;
  is_traditional_treatment: boolean;
  treatment_applied: string;
  book_remedy_id?: string;
  veterinarian_consulted: boolean;
  veterinarian_name?: string;
  follow_up_date?: string;
  photo_evidence_urls?: string[];
  source_language?: SupportedLanguage;
  created_at?: string;
}

export interface VaccinationRecord {
  id: string;
  cow_id: string;
  vaccine_name: string;
  administered_date: string;
  next_due_date: string;
  batch_number?: string;
  administered_by?: string;
}

export interface BookChapter {
  id: string;
  chapter_number: number;
  title_te: string;
  title_en: string;
  title_hi: string;
  description?: string;
  description_te?: string;
  description_hi?: string;
  page_start: number;
  page_end: number;
}

export type OcrVerificationStatus =
  | 'Extracted'
  | 'Needs Review'
  | 'Reviewed'
  | 'Verified'
  | 'Published';

export interface BookChunk {
  id: string;
  knowledge_id?: string;
  section_code?: string;
  chapter_id: string;
  chapter_number?: number;
  category?: string;
  subcategory?: string;
  section_title: string;
  section_title_en?: string;
  section_title_te?: string;
  section_title_hi?: string;
  page_number: number;
  page_end?: number;
  pdf_pages?: number[];
  source_filename?: string;
  source_batch?: string;
  verbatim_te?: string;
  content_te: string;
  content_en: string;
  content_hi: string;
  treatment_systems?: string[];
  symptoms_addressed: string[];
  target_conditions: string[];
  ingredients: string[];
  ingredients_te?: string[];
  ingredients_hi?: string[];
  preparation_steps: string[];
  preparation_steps_te?: string[];
  preparation_steps_hi?: string[];
  dosage_and_administration: string;
  dosage_te?: string;
  dosage_hi?: string;
  contraindications?: string;
  contraindications_te?: string;
  contraindications_hi?: string;
  red_flag_triggers?: string[];
  related_sections?: string[];
  follow_up_questions?: {
    en: string[];
    te: string[];
    hi: string[];
  };
  verification_status?: OcrVerificationStatus;
  translation_reviewed?: boolean;
  ocr_flags?: string[];
  is_verified: boolean;
  similarity?: number;
  // Additive multi-book metadata (optional so all existing Go Sanjeevani records remain backward-compatible)
  book_id?: string;
  book_title?: string;
  source_collection?: BookSourceCollection;
  original_language?: SupportedLanguage | 'mixed';
  applicable_species?: AnimalSpecies[];
  applicable_breeds?: string[];
}

export interface Reminder {
  id: string;
  user_id: string;
  cow_id?: string;
  cow_name?: string;
  cow_name_en?: string;
  cow_name_te?: string;
  cow_name_hi?: string;
  title: string;
  title_en?: string;
  title_te?: string;
  title_hi?: string;
  description?: string;
  description_en?: string;
  description_te?: string;
  description_hi?: string;
  reminder_type: 'vaccination' | 'deworming' | 'heat_check' | 'calving_due' | 'medication' | 'custom';
  due_date: string;
  is_completed: boolean;
  completed_at?: string;
  source_language?: SupportedLanguage;
}

export interface CommunityPost {
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  content: string;
  language: SupportedLanguage;
  symptom_tags: string[];
  photo_urls?: string[];
  status: 'pending_review' | 'approved' | 'flagged' | 'rejected';
  upvotes_count: number;
  created_at: string;
}

// Nutrition Ingredient Card Type
export interface NutritionIngredient {
  id: string;
  name_en: string;
  name_te: string;
  name_hi: string;
  category: 'green_fodder' | 'dry_roughage' | 'herbal_tonic' | 'concentrate' | 'mineral';
  photo_url: string;
  benefits_en: string;
  benefits_te: string;
  benefits_hi: string;
  nutrients: {
    crude_protein: string;
    energy_tdn: string;
    fiber: string;
    minerals: string;
    minerals_te?: string;
    minerals_hi?: string;
  };
  book_reference: {
    book_title: string;
    book_title_te?: string;
    book_title_hi?: string;
    chapter_number: number;
    page_number: number;
    section: string;
    section_te?: string;
    section_hi?: string;
  };
  recommended_daily_quantity: string;
  recommended_daily_quantity_te?: string;
  recommended_daily_quantity_hi?: string;
  is_sample_data: true;
}

// Community Case Study Type with Recovery Milestones
export interface RecoveryMilestone {
  day_number: number;
  title_en: string;
  title_te: string;
  title_hi?: string;
  description_en: string;
  description_te: string;
  description_hi?: string;
  status: 'observed' | 'treated' | 'recovered' | 'vet_inspected';
}

export interface CommunityCase {
  id: string;
  farmer_name: string;
  village_state: string;
  village_state_te?: string;
  village_state_hi?: string;
  title_en: string;
  title_te: string;
  title_hi: string;
  description_en: string;
  description_te: string;
  description_hi: string;
  photo_url: string;
  cattle_breed: string;
  cattle_breed_te?: string;
  cattle_breed_hi?: string;
  condition_category: string;
  condition_category_te?: string;
  condition_category_hi?: string;
  recovery_updates: RecoveryMilestone[];
  community_responses: {
    author: string;
    role: 'farmer' | 'pashu_sakhi' | 'gopalamitra';
    comment: string;
    comment_te?: string;
    comment_hi?: string;
    time_ago: string;
    time_ago_te?: string;
    time_ago_hi?: string;
    source_language?: SupportedLanguage;
  }[];
  helpful_votes: number;
  created_at: string;
  created_at_te?: string;
  created_at_hi?: string;
  source_language?: SupportedLanguage;
  is_sample_data?: boolean;
}

// Surabhi Conversation Session History
export interface ConversationHistorySession {
  id: string;
  title_en: string;
  title_te: string;
  title_hi?: string;
  date_label: string;
  date_label_te?: string;
  date_label_hi?: string;
  symptoms: string[];
  resolved_book_page?: number;
  was_emergency: boolean;
  messages_count: number;
}

// Guided Step-by-Step Triage
export interface GuidedQuestionStep {
  id: string;
  question_en: string;
  question_te: string;
  question_hi: string;
  icon: string;
  options: {
    id: string;
    label_en: string;
    label_te: string;
    label_hi: string;
    query_text: string;
    query_text_en?: string;
    query_text_te?: string;
    query_text_hi?: string;
    is_emergency_trigger?: boolean;
  }[];
}

export interface TriageEvaluation {
  isEmergency: boolean;
  urgencyLevel: 'safe' | 'caution' | 'emergency';
  matchedKeywords: string[];
  emergencyTitle: {
    en: string;
    te: string;
    hi: string;
  };
  recommendedAction: {
    en: string;
    te: string;
    hi: string;
  };
  hotline?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: {
    bookId?: string;
    bookName: string;
    chapter: string;
    page: number;
    pdfPage?: number;
    sectionTitle: string;
    sectionCode?: string;
    knowledgeId?: string;
  }[];
  triageAlert?: TriageEvaluation;
  photoUrl?: string;
  timestamp: string;
  isError?: boolean;
  failedQuery?: string;
  failedImage?: string;
}

// ============================================================================
// MULTI-BOOK KNOWLEDGE LIBRARY & SOURCE SEPARATION TYPES (PHASE 1)
// ============================================================================

export type AnimalSpecies =
  | 'indigenous_cow'
  | 'crossbred_cow'
  | 'cattle_general'
  | 'buffalo'
  | 'goat'
  | 'sheep'
  | 'other_livestock';

export type BookSourceCollection =
  | 'go_sanjeevani'
  | 'approved_book'
  | 'community_case'
  | 'vet_reviewed_case'
  | 'general_chat';

export type BookWorkflowStatus =
  | 'UPLOADED'
  | 'EXTRACTING'
  | 'EXTRACTION_COMPLETE'
  | 'NEEDS_REVIEW'
  | 'VERIFIED'
  | 'APPROVED_FOR_USE'
  | 'REJECTED';

export type BookSourceType = 'scanned' | 'selectable_text' | 'mixed' | 'physical_ocr_verified';

export type BookRightsStatus = 'owner_supplied' | 'public_domain' | 'licensed' | 'restricted';

export interface SourceBookRecord {
  book_id: string;
  title: string;
  title_en?: string;
  title_te?: string;
  title_hi?: string;
  author: string;
  author_en?: string;
  author_te?: string;
  author_hi?: string;
  publisher?: string;
  edition?: string;
  publication_year?: number | null;
  original_language: SupportedLanguage | 'mixed';
  total_pdf_pages: number;
  printed_page_count?: number;
  missing_page_ranges?: string[];
  species_covered: AnimalSpecies[];
  breeds_covered?: string[];
  topics: string[];
  source_type: BookSourceType;
  source_collection: Extract<BookSourceCollection, 'go_sanjeevani' | 'approved_book'>;
  source_filename: string;
  file_sha256?: string;
  upload_date: string;
  ocr_status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETE' | 'FAILED';
  verification_status: BookWorkflowStatus;
  approval_status: BookWorkflowStatus;
  is_active_for_rag: boolean;
  rights_status: BookRightsStatus;
  permitted_use: 'owner_authorized_rag' | 'reference_only' | 'restricted';
  version: number;
  verified_passage_count: number;
  needs_review_passage_count: number;
  notes?: string;
}

export interface MultiBookChapterRecord {
  chapter_uid: string; // `${book_id}::ch-${chapter_number}`
  book_id: string;
  chapter_number: number;
  title: string;
  title_en?: string;
  title_te?: string;
  title_hi?: string;
  description?: string;
  printed_page_start?: number | null;
  printed_page_end?: number | null;
  pdf_page_start?: number | null;
  pdf_page_end?: number | null;
}

export interface BookRawPageRecord {
  page_uid: string; // `${book_id}::pdf-${pdf_page_number}${split_suffix}`
  book_id: string;
  book_title: string;
  source_filename: string;
  pdf_page_number: number;
  split_half?: 'full' | 'left' | 'right';
  printed_page_number?: number | null;
  detected_orientation_deg: 0 | 90 | 180 | 270;
  extraction_method: 'pymupdf_text' | 'surya_ocr' | 'hybrid' | 'verified_manual_ocr';
  original_language: SupportedLanguage | 'mixed';
  original_language_text: string;
  extracted_text: string;
  ocr_confidence?: number | null;
  ocr_flags: string[];
  content_sha256: string;
  is_duplicate_of_page?: number | null;
  review_status: OcrVerificationStatus;
  workflow_status: BookWorkflowStatus;
}

export interface ExtractedQuantityItem {
  value: string;
  unit: string;
  raw_text: string;
  uncertain: boolean;
}

export interface KnowledgePassageRecord {
  passage_uid: string; // `${book_id}::${section_code || pdf_page_number}`
  book_id: string;
  book_title: string;
  source_collection: Extract<BookSourceCollection, 'go_sanjeevani' | 'approved_book'>;
  chapter_uid?: string;
  chapter_number?: number | null;
  section_code?: string;
  section_title: string;
  section_title_en?: string;
  section_title_te?: string;
  section_title_hi?: string;
  printed_page_number?: number | null;
  printed_page_end?: number | null;
  pdf_page_number?: number | null;
  pdf_pages: number[];
  source_filename: string;
  original_language: SupportedLanguage | 'mixed';
  original_language_text: string;
  extracted_text: string;
  translated_en?: string;
  translated_hi?: string;
  translated_te?: string;
  applicable_species: AnimalSpecies[];
  applicable_breeds: string[];
  age_group?: 'calf' | 'adult' | 'pregnant' | 'all';
  treatment_systems: string[];
  symptoms_addressed: string[];
  target_conditions: string[];
  ingredients: string[];
  preparation_steps: string[];
  dosage_and_administration?: string;
  contraindications?: string;
  extracted_quantities?: ExtractedQuantityItem[];
  ocr_confidence?: number | null;
  ocr_flags: string[];
  ocr_review_status: OcrVerificationStatus;
  workflow_status: BookWorkflowStatus;
  is_active_for_rag: boolean;
  preserves_legacy_id?: string;
}

export interface BookIngestionJobRecord {
  job_id: string;
  book_id: string;
  status: 'queued' | 'running' | 'paused' | 'failed' | 'completed';
  batch_size: number;
  last_completed_pdf_page: number;
  total_pdf_pages: number;
  failed_pages: number[];
  duplicate_pages: number[];
  estimated_cost_usd: number;
  actual_api_calls: number;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeConflictRecord {
  conflict_id: string;
  condition_key: string;
  species: AnimalSpecies;
  passage_a_uid: string;
  passage_b_uid: string;
  conflict_summary: string;
  resolution_status: 'open_vet_review' | 'resolved_note' | 'superseded';
  vet_guidance_note?: string;
  created_at: string;
}

export interface VeterinarianReviewedCaseRecord {
  case_id: string;
  source_collection: 'vet_reviewed_case';
  species: AnimalSpecies;
  breed?: string;
  condition_category: string;
  original_language: SupportedLanguage;
  clinical_summary: string;
  veterinarian_name?: string;
  is_expert_approved: boolean;
  reviewed_at?: string;
}
