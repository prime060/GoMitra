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
  species: CattleSpecies;
  breed: string;
  gender: CattleGender;
  age_years?: number;
  date_of_birth?: string;
  lactation_stage: LactationStage;
  calving_count: number;
  photo_url?: string;
  daily_milk_yield_liters?: number;
  vaccination_status?: string;
  medical_notes?: string;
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
  page_start: number;
  page_end: number;
}

export interface BookChunk {
  id: string;
  chapter_id: string;
  section_title: string;
  page_number: number;
  content_te: string;
  content_en: string;
  content_hi: string;
  symptoms_addressed: string[];
  target_conditions: string[];
  ingredients: string[];
  preparation_steps: string[];
  dosage_and_administration: string;
  contraindications?: string;
  red_flag_triggers?: string[];
  is_verified: boolean;
  similarity?: number;
}

export interface Reminder {
  id: string;
  user_id: string;
  cow_id?: string;
  cow_name?: string;
  title: string;
  description?: string;
  reminder_type: 'vaccination' | 'deworming' | 'heat_check' | 'calving_due' | 'medication' | 'custom';
  due_date: string;
  is_completed: boolean;
  completed_at?: string;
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
  };
  book_reference: {
    book_title: string;
    chapter_number: number;
    page_number: number;
    section: string;
  };
  recommended_daily_quantity: string;
  is_sample_data: true;
}

// Community Case Study Type with Recovery Milestones
export interface RecoveryMilestone {
  day_number: number;
  title_en: string;
  title_te: string;
  description_en: string;
  description_te: string;
  status: 'observed' | 'treated' | 'recovered' | 'vet_inspected';
}

export interface CommunityCase {
  id: string;
  farmer_name: string;
  village_state: string;
  title_en: string;
  title_te: string;
  title_hi: string;
  description_en: string;
  description_te: string;
  description_hi: string;
  photo_url: string;
  cattle_breed: string;
  condition_category: string;
  recovery_updates: RecoveryMilestone[];
  community_responses: {
    author: string;
    role: 'farmer' | 'pashu_sakhi' | 'gopalamitra';
    comment: string;
    time_ago: string;
  }[];
  helpful_votes: number;
  created_at: string;
  is_sample_data: true;
}

// Surabhi Conversation Session History
export interface ConversationHistorySession {
  id: string;
  title_en: string;
  title_te: string;
  date_label: string;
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
