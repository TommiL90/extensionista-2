/** Dados prontos para exibição, calculados no servidor. */
export interface WindFlow {
  lat: number;
  lng: number;
  /** Para onde o vento vai, em graus (0 = norte, 90 = leste). */
  to: number;
  speed: number;
}

export interface ConditionsView {
  why: string;
  storm: string | null;
  alerts: string;
  rainy: boolean;
  rainDetail: string | null;
  wind: string;
  waves: string;
  temp: string;
  windLabel: string;
  waveLabel: string;
  tempLabel: string;
  relation: string | null;
  direction: string | null;
  compass: string | null;
  gusts: string | null;
  /** Para onde a seta aponta; null se não há direção. */
  arrow: number | null;
}
