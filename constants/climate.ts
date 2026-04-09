export interface MonthClimate {
  name: string;
  temperature: number; // Avg temp in C
  sunlight: number;    // Estimated avg direct sun hours
  humidity: number;    // Estimated avg humidity %
}

// Average climate data for San Luis, Batangas
export const MONTHLY_CLIMATE: MonthClimate[] = [
  { name: 'January', temperature: 26, sunlight: 7, humidity: 73 },
  { name: 'February', temperature: 26, sunlight: 7, humidity: 72 },
  { name: 'March', temperature: 28, sunlight: 9, humidity: 68 },
  { name: 'April', temperature: 30, sunlight: 9, humidity: 63 },
  { name: 'May', temperature: 30, sunlight: 7, humidity: 75 },
  { name: 'June', temperature: 29, sunlight: 5, humidity: 83 },
  { name: 'July', temperature: 28, sunlight: 5, humidity: 88 },
  { name: 'August', temperature: 28, sunlight: 5, humidity: 88 },
  { name: 'September', temperature: 28, sunlight: 5, humidity: 88 },
  { name: 'October', temperature: 28, sunlight: 5, humidity: 83 },
  { name: 'November', temperature: 27, sunlight: 6, humidity: 78 },
  { name: 'December', temperature: 26, sunlight: 7, humidity: 76 },
];
