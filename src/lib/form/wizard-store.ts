import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type WizardDraft = Partial<{
  hh_size: number;
  hh_children: number;
  head_age_band: string;
  head_edu: string;
  spouse_edu: string;
  wall_material: string;
  floor_material: string;
  roof_material: string;
  rooms_count: number;
  separate_dining: boolean;
  separate_kitchen: boolean;
  water_source: string;
  toilet_type: string;
  location_type: string;
  cooking_fuel: string;
  lpg_kg_month: number;
  electricity_source: string;
  tenure_type: string;
  ethnic_minority: boolean;
  assets: string[];
  diesel_kg_month: number;
  labour_type: string;
  land_owned: string;
  remittance_2y: boolean;
  members: Array<Record<string, unknown>>;
}>;

type WizardStore = {
  currentStep: number;
  answers: WizardDraft;
  setAnswer: (id: keyof WizardDraft, value: unknown) => void;
  setStep: (step: number) => void;
  reset: () => void;
};

export const useWizardStore = create<WizardStore>()(
  persist(
    (set) => ({
      currentStep: 0,
      answers: {
        hh_size: 1,
        hh_children: 0,
        rooms_count: 1,
        lpg_kg_month: 0,
        diesel_kg_month: 0,
        assets: [],
        separate_dining: false,
        separate_kitchen: false,
        ethnic_minority: false,
        remittance_2y: false,
        members: [],
      },
      setAnswer: (id, value) => set((state) => ({ answers: { ...state.answers, [id]: value } })),
      setStep: (step) => set({ currentStep: step }),
      reset: () => set({ currentStep: 0, answers: {
        hh_size: 1,
        hh_children: 0,
        rooms_count: 1,
        lpg_kg_month: 0,
        diesel_kg_month: 0,
        assets: [],
        separate_dining: false,
        separate_kitchen: false,
        ethnic_minority: false,
        remittance_2y: false,
        members: [],
      } }),
    }),
    {
      name: "pmt-wizard-draft",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ answers: state.answers, currentStep: state.currentStep }) as unknown as WizardStore,
    },
  ),
);
