import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabaseClient";
import dataReducer, { hydrateData } from "@/redux-beta/dataSlice";
import lookReducer, { hydrateLook } from "@/redux-beta/lookSlice";
import uiReducer, {
  hydrateContactColumns,
  hydrateExperienceFormat,
  hydrateSectionOrder,
} from "@/redux-beta/uiSlice";
import {
  mapResumeRowToDataState,
  mapRowToContactColumns,
  mapRowToExperienceFormat,
  mapRowToLook,
  mapRowToSectionOrder,
} from "@/redux-beta/cloudMappers";

// A throwaway store holding just one resume's content, for printing it from
// the dashboard without opening the editor. Deliberately separate from the
// app's main store: no cloud-sync middleware and no localStorage
// subscription, so loading a resume here can never write anything back —
// not to Supabase, and not over the anonymous local resume's snapshot.
function createPrintStore() {
  return configureStore({
    reducer: combineReducers({
      data: dataReducer,
      ui: uiReducer,
      looks: lookReducer,
    }),
  });
}

export type PrintStore = ReturnType<typeof createPrintStore>;

export async function loadPrintStore(resumeId: string): Promise<PrintStore> {
  const { data: row, error } = await supabase
    .from("resumes")
    .select(
      "*, skills(*), projects(*), experience(*), certifications(*), achievements(*)"
    )
    .eq("id", resumeId)
    .single();
  if (error || !row) throw new Error(error?.message ?? "Couldn't load this resume");

  const store = createPrintStore();
  store.dispatch(hydrateData(mapResumeRowToDataState(row)));
  store.dispatch(hydrateLook(mapRowToLook(row.look)));
  store.dispatch(hydrateExperienceFormat(mapRowToExperienceFormat(row.ui)));
  store.dispatch(hydrateSectionOrder(mapRowToSectionOrder(row.ui)));
  store.dispatch(hydrateContactColumns(mapRowToContactColumns(row.ui)));
  return store;
}
