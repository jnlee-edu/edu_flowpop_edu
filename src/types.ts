// Type A Schema
export interface FlowpopData {
  ADMI_CD: number;
  CTY_NM: string;
  ADMI_NM: string;
  TIME_CD: number;
  FORN_GB: "N" | "F";
  ETL_YMD: string;
  [key: string]: string | number; // For M_10_CNT, etc.
}

// Type B Schema
export interface InflowData {
  ETLYM: string;
  DOW: string;
  D_CTY_NM: string;
  D_TIME_CD: number;
  PURPOSE: number | string;
  CNT: number;
  SEX_CD?: string;
  TRANS_GB?: number | string;
}

export type AnyData = any;

export interface Filters {
  gu: string;
  dong: string;
  dow: string;
  forn: string;
  timeStart: number;
  timeEnd: number;
}
