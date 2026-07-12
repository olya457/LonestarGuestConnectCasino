import type {ImageSourcePropType} from 'react-native';

export type ServiceCategory =
  | 'Breakfast'
  | 'Starters'
  | 'Main Courses'
  | 'Desserts'
  | 'Drinks';

export type ServiceItem = {
  id: string;
  name: string;
  category: ServiceCategory;
  ingredients: string;
  price: number;
  image: ImageSourcePropType;
};

export type RequestItem = {
  optionId: string;
  quantity: number;
};

export type PropertyPlace = {
  id: string;
  name: string;
  image: ImageSourcePropType;
  openingHours: string;
  phone: string;
  shortDescription: string;
  fullDescriptionParagraph1: string;
  fullDescriptionParagraph2: string;
  pin: {
    top: `${number}%`;
    left: `${number}%`;
  };
};

export type RideClassId = 'economy' | 'standard' | 'family' | 'premium';

export type RideTiming = 'ASAP' | 'Scheduled';

export type RidePlan = {
  selectedCategory: RideClassId;
  bookingType: RideTiming;
  scheduledDate: string;
  scheduledTime: string;
};

export type RoomLightTone =
  | 'Emerald'
  | 'Warm White'
  | 'Soft Gold'
  | 'Ocean Blue'
  | 'Rose'
  | 'Violet';

export type RoomScene =
  | 'Relax'
  | 'Reading'
  | 'Night'
  | 'Romantic'
  | 'Work'
  | 'Custom';

export type RoomSceneSettings = {
  brightness: number;
  color: RoomLightTone;
  preset: RoomScene;
  timerEnabled: boolean;
  turnOnTime: string;
  turnOffTime: string;
};

export type ExpandedPlaceState = Record<string, boolean>;

export type PlanCategory = 'Dining' | 'Casino' | 'Wellness' | 'Transport' | 'Event';

export type DayPlanEntry = {
  id: string;
  title: string;
  category: PlanCategory;
  time: string;
  location: string;
  completed: boolean;
  createdAt: string;
};

export type AssistanceCategory =
  | 'Housekeeping'
  | 'Fresh towels'
  | 'Technical help'
  | 'Concierge'
  | 'Accessibility';

export type WorkflowStatus = 'Sent' | 'Accepted' | 'In progress' | 'Completed' | 'Cancelled';

export type AssistanceRequest = {
  id: string;
  category: AssistanceCategory;
  note: string;
  preferredTime: string;
  status: WorkflowStatus;
  createdAt: string;
  updatedAt: string;
};

export type ActivityRecord = {
  id: string;
  title: string;
  detail: string;
  status: WorkflowStatus | 'Scheduled';
  kind: 'plan' | 'assistance' | 'dining' | 'ride';
  createdAt: string;
};

export type CasinoZone = {
  id: string;
  name: string;
  category: 'Tables' | 'Poker' | 'Slots' | 'Events';
  level: string;
  hours: string;
  occupancy: 'Quiet' | 'Moderate' | 'Busy';
  minimumAge: string;
  description: string;
  marker: {latitude: number; longitude: number};
};
