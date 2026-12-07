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

export interface BookChunk {
  id: string;
  chapter_id: string;
  section_title: string;
  section_title_en?: string;
  section_title_te?: string;
  section_title_hi?: string;
  page_number: number;
  content_te: string;
  content_en: string;
  content_hi: string;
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
  is_verified: boolean;
  similarity?: number;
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
    bookName: string;
    chapter: string;
    page: number;
    sectionTitle: string;
  }[];
  triageAlert?: TriageEvaluation;
  photoUrl?: string;
  timestamp: string;
}
